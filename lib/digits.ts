const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/**
 * Turns Persian (۰-۹) and Arabic-Indic (٠-٩) digits into ASCII so a phone
 * number typed on a Persian keyboard validates and stores the same way.
 */
export const toLatinDigits = (input: string) =>
  input
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));

/** Prints an ASCII number with Persian digits for the fa/ckb interface. */
export const toPersianDigits = (input: string | number) =>
  String(input).replace(/[0-9]/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
