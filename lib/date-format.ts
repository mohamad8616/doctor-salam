import { INTL_LOCALE, type Locale } from "./i18n/config";
import { toPersianDigits } from "./digits";

/**
 * Labels for the booking wizard. Dates are formatted from a civil day key
 * ("2026-12-05") read as UTC midnight, never from an instant: the server runs in
 * a different timezone than the browser, so formatting an instant would print a
 * different day on each side and break hydration.
 *
 * Formatting goes through Intl with the active locale, so Persian shows the
 * Jalali calendar (۱۸ آذر) while English shows the Gregorian one. Formatters are
 * cached because the wizard formats every slot on each render.
 */
const cache = new Map<string, Intl.DateTimeFormat>();
const numberFormat = new Map<Locale, Intl.NumberFormat>();

const formatter = (locale: Locale, options: Intl.DateTimeFormatOptions) => {
  const key = `${locale}:${JSON.stringify(options)}`;
  let cached = cache.get(key);
  if (!cached) {
    cached = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
      timeZone: "UTC",
      ...options,
    });
    cache.set(key, cached);
  }
  return cached;
};

const civilDate = (dayKey: string) => {
  const [year, month, day] = dayKey.split("-").map(Number);
  return new Date(Date.UTC(year, (month ?? 1) - 1, day ?? 1));
};

const pad = (value: number) => String(value).padStart(2, "0");

export const formatWeekday = (dayKey: string, locale: Locale) =>
  formatter(locale, { weekday: "long" }).format(civilDate(dayKey));

export const formatDayNumber = (dayKey: string, locale: Locale) =>
  formatter(locale, { day: "numeric" }).format(civilDate(dayKey));

/** "۱۸ آذر". */
export const formatMonthDay = (dayKey: string, locale: Locale) =>
  formatter(locale, { month: "long", day: "numeric" }).format(civilDate(dayKey));

/** "آذر ۱۴۰۵". */
export const formatMonthYear = (dayKey: string, locale: Locale) =>
  formatter(locale, { month: "long", year: "numeric" }).format(
    civilDate(dayKey)
  );

/** Title above the week strip: one month, or both when the week spans two. */
export const formatDayRange = (from: string, to: string, locale: Locale) => {
  const first = formatMonthYear(from, locale);
  const last = formatMonthYear(to, locale);
  if (first === last) return first;
  return `${formatMonthDay(from, locale)} – ${formatMonthDay(to, locale)}`;
};

/** "۱۴:۲۰" — slot times are wall-clock numbers, not instants. */
export const formatClock = (hour: number, minute: number, locale: Locale) => {
  const text = `${pad(hour)}:${pad(minute)}`;
  return locale === "en" ? text : toPersianDigits(text);
};

/** Counts and step numbers in the locale's digits (۲۱, 21). */
export const formatNumber = (value: number, locale: Locale) => {
  let cached = numberFormat.get(locale);
  if (!cached) {
    cached = new Intl.NumberFormat(INTL_LOCALE[locale]);
    numberFormat.set(locale, cached);
  }
  return cached.format(value);
};
