import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";
import { LOGIN_RATE_LIMIT, clientIdentifier, rateLimit } from "./rate-limit";
import { logAudit } from "./audit";

/**
 * Sign-in abuse limits. These values are documented in README.md ("Sign-in
 * lockout"); keep both in sync.
 */
export const LOGIN_MAX_ATTEMPTS = 5;
export const LOGIN_LOCK_WINDOW_MS = 15 * 60 * 1000;

/** Time budget for a session before sign-in is required again. */
export const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

// bcrypt hash of a random value that is never disclosed. Compared when no account
// matches so a wrong email takes as long as a wrong password (no timing oracle).
const DUMMY_PASSWORD_HASH =
  "$2b$10$1OcDtPrwqNqxWVF34n8neO2IPvMl6dB7yE1isR.41CS2zpDbUacUG";

function forwardedFor(
  req: { headers?: Record<string, string | string[] | undefined> } | undefined,
) {
  const raw = req?.headers?.["x-forwarded-for"];
  return Array.isArray(raw) ? raw.join(",") : raw;
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),

  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;

        const ip = clientIdentifier(forwardedFor(req));

        // Per-client limit stops credential stuffing across many accounts; the
        // per-account lockout below still applies on top of it.
        const limited = await rateLimit(
          `login:${ip}`,
          LOGIN_RATE_LIMIT.limit,
          LOGIN_RATE_LIMIT.windowMs,
        );
        if (!limited.success) return null;

        const email = credentials.email.toLowerCase();
        const user = await prisma.user.findUnique({ where: { email } });
        const now = new Date();

        // Always run one bcrypt comparison, even for an unknown account, so the
        // response time does not reveal whether the email exists.
        const valid = await bcrypt.compare(
          credentials.password,
          user?.password ?? DUMMY_PASSWORD_HASH,
        );

        // A removed or disabled account cannot sign in. The result is the same as a
        // wrong credential so the response does not reveal whether the account exists.
        if (!user || !user.isActive || user.deletedAt) {
          await logAudit({
            userId: user?.id ?? null,
            userEmail: email,
            userRole: user?.role ?? "CUSTOMER",
            action: "LOGIN_FAILED",
            entity: "User",
            entityId: user?.id?.toString(),
            ipAddress: ip,
            metadata: { reason: "unknown_or_inactive" },
          });
          return null;
        }

        // Refuse inside the lockout window, even with the correct credential.
        if (user.lockedUntil && user.lockedUntil > now) {
          return null;
        }

        if (!valid) {
          // A lock that has expired no longer counts against the account.
          const previousAttempts = user.lockedUntil ? 0 : user.loginAttempts;
          const failedAttempts = previousAttempts + 1;

          await prisma.user.update({
            where: { id: user.id },
            data: {
              loginAttempts: failedAttempts,
              lockedUntil:
                failedAttempts >= LOGIN_MAX_ATTEMPTS
                  ? new Date(now.getTime() + LOGIN_LOCK_WINDOW_MS)
                  : null,
            },
          });

          await logAudit({
            userId: user.id,
            userEmail: email,
            userRole: user.role,
            action: "LOGIN_FAILED",
            entity: "User",
            entityId: user.id.toString(),
            ipAddress: ip,
            metadata: { reason: "bad_password", attempts: failedAttempts },
          });

          return null;
        }

        // Successful sign-in clears the counters and records when it happened.
        await prisma.user.update({
          where: { id: user.id },
          data: { loginAttempts: 0, lockedUntil: null, lastLogin: now },
        });

        await logAudit({
          userId: user.id,
          userEmail: email,
          userRole: user.role,
          action: "LOGIN",
          entity: "User",
          entityId: user.id.toString(),
          ipAddress: ip,
        });

        return {
          id: user.id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          passwordChangedAt: user.passwordChangedAt,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.pwAt = user.passwordChangedAt
          ? new Date(user.passwordChangedAt).toISOString()
          : null;
        token.invalid = false;
        return token;
      }

      // Every later call re-reads the account, so a deactivated, deleted, demoted
      // or password-changed account loses its existing token on the next request.
      const userId = Number(token.id);
      if (!Number.isInteger(userId) || userId <= 0) {
        token.invalid = true;
        return token;
      }

      const current = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          role: true,
          isActive: true,
          deletedAt: true,
          passwordChangedAt: true,
        },
      });

      const currentPwAt = current?.passwordChangedAt.toISOString() ?? null;
      if (
        !current ||
        !current.isActive ||
        current.deletedAt ||
        (token.pwAt ?? null) !== currentPwAt
      ) {
        token.invalid = true;
        token.id = "";
        token.role = "CUSTOMER";
        return token;
      }

      token.role = current.role;
      token.invalid = false;
      return token;
    },

    session({ session, token }) {
      session.user.id = token.invalid ? "" : token.id;
      session.user.role = token.role;
      return session;
    },
  },

  pages: {
    signIn: "/auth/login",
  },

  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
  },

  secret: process.env.NEXTAUTH_SECRET,
};
