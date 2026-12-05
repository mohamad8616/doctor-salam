import { DEFAULT_LOCALE, INTL_LOCALE, type Locale } from "./i18n/config";

const dateTimeFormatters = new Map<string, Intl.DateTimeFormat>();
const dateFormatters = new Map<string, Intl.DateTimeFormat>();

const dateTimeFormatter = (locale: Locale) => {
  const intlLocale = INTL_LOCALE[locale];
  let formatter = dateTimeFormatters.get(intlLocale);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(intlLocale, {
      dateStyle: "medium",
      timeStyle: "short",
    });
    dateTimeFormatters.set(intlLocale, formatter);
  }
  return formatter;
};

const dateFormatter = (locale: Locale) => {
  const intlLocale = INTL_LOCALE[locale];
  let formatter = dateFormatters.get(intlLocale);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(intlLocale, { dateStyle: "medium" });
    dateFormatters.set(intlLocale, formatter);
  }
  return formatter;
};

export const formatDateTime = (date: Date, locale: Locale = DEFAULT_LOCALE) =>
  dateTimeFormatter(locale).format(date);

export const formatDate = (date: Date, locale: Locale = DEFAULT_LOCALE) =>
  dateFormatter(locale).format(date);
