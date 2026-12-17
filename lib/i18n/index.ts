// lib/i18n/index.ts
//
// Locale plumbing without a dependency: Indonesian is the source language, so the
// dictionary key IS the Indonesian copy and English supplies the translation. A key
// with no English entry falls back to the source text instead of rendering empty.
import { enAdmin } from "./en-admin";
import { enPublic } from "./en-public";
import { enShared } from "./en-shared";

export type Locale = "id" | "en";

export const LOCALE_COOKIE = "crazwash.locale";
export const DEFAULT_LOCALE: Locale = "id";

export type Dictionary = Record<string, string>;
export type Translate = (
  key: string,
  vars?: Record<string, string | number>,
) => string;

export function normalizeLocale(value: string | null | undefined): Locale {
  return value === "en" ? "en" : DEFAULT_LOCALE;
}

const english: Dictionary = { ...enShared, ...enPublic, ...enAdmin };

export function translate(
  locale: Locale,
  key: string,
  vars?: Record<string, string | number>,
): string {
  let text = locale === "en" ? (english[key] ?? key) : key;

  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }

  return text;
}

/** Binds a locale so call sites read `t("...")`. */
export function translator(locale: Locale): Translate {
  return (key, vars) => translate(locale, key, vars);
}
