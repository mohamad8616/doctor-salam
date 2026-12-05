// Supported languages of the whole app. Persian is the default and the source
// language of every UI string (see lib/i18n/messages).
export const LOCALES = ["fa", "ckb", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "fa";

/** Cookie that stores the visitor's language between requests. */
export const LOCALE_COOKIE = "locale";

export const LOCALE_LABELS: Record<Locale, string> = {
  fa: "فارسی",
  ckb: "کوردی",
  en: "English",
};

/** Short label for compact buttons. */
export const LOCALE_SHORT_LABELS: Record<Locale, string> = {
  fa: "فا",
  ckb: "کو",
  en: "EN",
};

/** Value of the <html lang> attribute for each language. */
export const HTML_LANG: Record<Locale, string> = {
  fa: "fa",
  ckb: "ckb",
  en: "en",
};

export const isLocale = (value: unknown): value is Locale =>
  typeof value === "string" && (LOCALES as readonly string[]).includes(value);

export const isRtl = (locale: Locale) => locale !== "en";

export const dirOf = (locale: Locale) => (isRtl(locale) ? "rtl" : "ltr");

/** BCP 47 tag used for dates and numbers. */
export const INTL_LOCALE: Record<Locale, string> = {
  fa: "fa-IR",
  ckb: "ckb-IQ",
  en: "en-GB",
};
