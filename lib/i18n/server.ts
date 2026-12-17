// lib/i18n/server.ts
//
// Server-only locale access: the chosen locale rides in a cookie, so server
// components resolve it on each request.
import { cookies } from "next/headers";

import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  normalizeLocale,
  translator,
  type Locale,
  type Translate,
} from "./index";

export async function getLocale(): Promise<Locale> {
  try {
    const store = await cookies();
    return normalizeLocale(store.get(LOCALE_COOKIE)?.value);
  } catch {
    // Outside a request (tests, static rendering) the source locale applies.
    return DEFAULT_LOCALE;
  }
}

export async function getT(): Promise<Translate> {
  return translator(await getLocale());
}
