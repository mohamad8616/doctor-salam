import { cookies } from "next/headers";
import { cache } from "react";
import {
  DEFAULT_LOCALE,
  dirOf,
  isLocale,
  LOCALE_COOKIE,
  type Locale,
} from "./config";
import { createTranslator, type Translate } from "./translate";

/** The language requested by the visitor, read from the locale cookie. */
export const getLocale = cache(async (): Promise<Locale> => {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
});

/** Locale, direction and translator for a server component or server action. */
export const getI18n = cache(
  async (): Promise<{
    locale: Locale;
    dir: "rtl" | "ltr";
    t: Translate;
  }> => {
    const locale = await getLocale();
    return { locale, dir: dirOf(locale), t: createTranslator(locale) };
  }
);

/** Translator only — handy in server actions. */
export const getTranslator = async (): Promise<Translate> => {
  const { t } = await getI18n();
  return t;
};
