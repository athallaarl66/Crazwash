// components/i18n/LanguageSwitcher.tsx
"use client";

import { Languages } from "lucide-react";

import { useLocale } from "@/components/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

/** Flips between Indonesian and English; the choice is stored in a cookie. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();
  const next = locale === "id" ? "en" : "id";

  return (
    <button
      type="button"
      onClick={() => setLocale(next)}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-body-sm font-medium text-card-foreground hover:bg-muted transition-colors cursor-pointer",
        className,
      )}
      aria-label={t("Ganti bahasa")}
      title={t("Ganti bahasa")}
    >
      <Languages className="h-4 w-4" aria-hidden />
      {locale === "id" ? "ID" : "EN"}
    </button>
  );
}
