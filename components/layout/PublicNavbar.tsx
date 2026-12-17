// components/layout/PublicNavbar.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";

export function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const active = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  const { t } = useLocale();

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-card shadow-soft">
      <div className="container-custom">
        <div className="flex h-16 items-center justify-between">
          {/* LOGO */}
          <Link href="/" className="flex items-center gap-2 group">
            <Image
              src="/crazwash.svg"
              alt="Crazwash"
              width={42}
              height={42}
              priority
              className="transition-transform group-hover:scale-110 duration-300"
            />
            <span className="text-h5 text-card-foreground">
              Crazwash<span className="text-accent">.</span>
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="/"
              aria-current={active("/") ? "page" : undefined}
              className={`text-body font-medium hover:text-accent transition-colors ${active("/") ? "text-primary underline underline-offset-8" : "text-card-foreground"}`}
            >
              Home
            </Link>
            <Link
              href="/services"
              aria-current={active("/services") ? "page" : undefined}
              className={`text-body font-medium hover:text-accent transition-colors ${active("/services") ? "text-primary underline underline-offset-8" : "text-card-foreground"}`}
            >
              {t("Layanan")}
            </Link>
            <Button asChild
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-accent transition-all duration-300"
              >
              <Link href="/order">

                {t("Pesan Sekarang")}
              
              </Link>
            </Button>
            <Link
              href="/auth/login"
              className="text-body-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              {t("Login Admin")}
            </Link>
            <LanguageSwitcher />
          </div>

          {/* Mobile Toggle */}
          <button
            className="md:hidden p-2 hover:bg-muted rounded-lg transition-colors"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? (
              <X className="h-6 w-6 text-card-foreground" />
            ) : (
              <Menu className="h-6 w-6 text-card-foreground" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden border-t border-border py-4 space-y-3 overflow-hidden"
            >
              <Link
                href="/"
                className="block px-4 py-2 text-body font-medium text-card-foreground hover:bg-muted rounded-lg transition-colors"
                onClick={() => setOpen(false)}
              >
                Home
              </Link>
              <Link
                href="/services"
                className="block px-4 py-2 text-body font-medium text-card-foreground hover:bg-muted rounded-lg transition-colors"
                onClick={() => setOpen(false)}
              >
                {t("Layanan")}
              </Link>
              <div className="px-4">
                <Link href="/order" onClick={() => setOpen(false)}>
                  <Button className="w-full bg-primary text-primary-foreground hover:bg-accent">
                    {t("Pesan Sekarang")}
                  </Button>
                </Link>
              </div>
              <div className="px-4">
                <Link href="/auth/login" onClick={() => setOpen(false)}>
                  <Button
                    variant="outline"
                    className="w-full border-border text-card-foreground hover:bg-muted"
                  >
                    {t("Login Admin")}
                  </Button>
                </Link>
              </div>
              <div className="px-4">
                <LanguageSwitcher className="w-full justify-center" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}
