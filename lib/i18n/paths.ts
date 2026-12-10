import { DEFAULT_LOCALE, LOCALES, type Locale } from "./config";

/**
 * The public address of a page in one language. Persian is the default, so it
 * keeps the short address and the other two carry a prefix: `/blog`,
 * `/en/blog`, `/ckb/blog`.
 */
export const localizedPath = (locale: Locale, path: string) => {
  const clean = `/${path.replace(/^\/+/, "")}`;
  if (locale === DEFAULT_LOCALE) return clean;
  return `/${locale}${clean === "/" ? "" : clean}`;
};

/** `hreflang` map for one page: the same page in all three languages. */
export const alternatePaths = (path: string) => {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    languages[locale] = localizedPath(locale, path);
  }
  languages["x-default"] = localizedPath(DEFAULT_LOCALE, path);
  return languages;
};

/** The same page in another language, used by the language picker. */
export const switchLocalePath = (pathname: string, next: Locale) => {
  const parts = pathname.split("/").filter(Boolean);
  const rest = LOCALES.includes(parts[0] as Locale) ? parts.slice(1) : parts;
  const path = localizedPath(next, rest.join("/"));
  return path === "" ? "/" : path;
};
