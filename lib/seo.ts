import type { Metadata } from "next";
import { alternatePaths, localizedPath } from "@/lib/i18n/paths";

/**
 * One place for the strings and the URL rules that every page repeats. A public
 * page has one address per language (`/blog`, `/en/blog`, `/ckb/blog`), so the
 * canonical points at the page's own language and `hreflang` links the three
 * copies of it.
 */
export const SITE_NAME = "سیستم نوبت دهی آنلاین";

export const SITE_DESCRIPTION =
  "سیستم نوبت دهی آنلاین برای مطب پزشکان، بیمارستان‌ها، کلینیک‌ها و مراکز درمانی";

export type SeoLocale = "fa" | "ckb" | "en";

const OG_LOCALE: Record<SeoLocale, string> = {
  fa: "fa_IR",
  ckb: "ckb_IQ",
  en: "en_GB",
};

/** The public address of the site, without a trailing slash. */
export const siteUrl = () =>
  (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );

export const absoluteUrl = (path: string) =>
  `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;

type PageMetadataInput = {
  title: string;
  description: string;
  /** Route this page lives on, without a language prefix. */
  path: string;
  locale?: SeoLocale;
  type?: "website" | "article";
  /** ISO dates for articles. */
  publishedTime?: string;
  modifiedTime?: string;
  /** Keep private or thin pages out of the index. */
  noIndex?: boolean;
};

/**
 * Metadata for one public page: title, description, canonical, the three
 * `hreflang` copies, OpenGraph and the Twitter card. `metadataBase` in the root
 * layout turns the relative canonical into an absolute URL.
 */
export const pageMetadata = ({
  title,
  description,
  path,
  locale = "fa",
  type = "website",
  publishedTime,
  modifiedTime,
  noIndex = false,
}: PageMetadataInput): Metadata => {
  const canonical = localizedPath(locale, path);

  return {
    title,
    description,
    alternates: { canonical, languages: alternatePaths(path) },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      type,
      title,
      description,
      url: absoluteUrl(canonical),
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale],
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
};
