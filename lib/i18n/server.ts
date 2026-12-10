import { cookies } from "next/headers";
import { DEFAULT_LOCALE, dirOf, isLocale, LOCALE_COOKIE, type Locale } from "./config";
import { createTranslator, type Translate } from "./translate";

/** The `params` of a route that sits under `app/(site)/[locale]`. */
export type LocaleParams = { params: Promise<{ locale: string }> };

/** A `params` promise, or nothing for a route with no language segment. */
type LocaleSource = Promise<{ locale?: string }> | undefined;

export type I18n = { locale: Locale; dir: "rtl" | "ltr"; t: Translate };

/** The language stored in the cookie, for the signed-in area. */
export const getLocaleFromCookie = async (): Promise<Locale> => {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
};

/**
 * The language of the URL wins. A route without a `[locale]` segment (the
 * signed-in area) has no parameter, so the cookie decides there.
 */
export const resolveLocale = async (
  params?: LocaleSource
): Promise<Locale> => {
  if (params) {
    const { locale } = await params;
    if (isLocale(locale)) return locale;
  }
  return getLocaleFromCookie();
};

/** Locale, direction and translator for a server component or server action. */
export const getI18n = async (params?: LocaleSource): Promise<I18n> => {
  const locale = await resolveLocale(params);
  return { locale, dir: dirOf(locale), t: createTranslator(locale) };
};

/** Kept for the signed-in area, where the cookie is still the source. */
export const getLocale = getLocaleFromCookie;

/** Translator only — handy in server actions. */
export const getTranslator = async (
  params?: LocaleSource
): Promise<Translate> => {
  const { t } = await getI18n(params);
  return t;
};
