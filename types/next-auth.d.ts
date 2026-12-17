import "next-auth";
import "next-auth/jwt";
import type { Role } from "@prisma/client";

declare module "next-auth" {
  interface User {
    id: string;
    email: string | null;
    name: string;
    role: Role;
    passwordChangedAt?: Date | string;
  }

  interface Session {
    user: {
      id: string;
      email: string | null;
      name: string;
      role: Role;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    /** passwordChangedAt at sign-in; a different DB value revokes the token. */
    pwAt?: string | null;
    /** Set when the stored account changed; no identity is exposed. */
    invalid?: boolean;
  }
}
