import "server-only";

import { cookies } from "next/headers";

import { DEFAULT_LANG, isLang, isTheme, LANG_COOKIE, THEME_COOKIE, type L, type Lang, type Theme } from "./i18n";

export async function getLang(): Promise<Lang> {
  const value = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(value) ? value : DEFAULT_LANG;
}

export async function getTheme(): Promise<Theme> {
  const value = (await cookies()).get(THEME_COOKIE)?.value;
  return isTheme(value) ? value : "system";
}

/** A page title in the visitor's language. */
export async function title(text: L): Promise<{ title: string }> {
  return { title: text[await getLang()] };
}
