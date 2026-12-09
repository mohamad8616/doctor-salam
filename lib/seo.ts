import type { Metadata } from "next";

/**
 * One place for the strings and the URL rules that every page repeats. The site
 * has one URL per page and switches language with a cookie, so there are no
 * per-language URLs and no `hreflang` set: the canonical always points at the
 * same address in all three languages.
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
  /** Route this page lives on, used for the canonical and `og:url`. */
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
 * Metadata for one public page: title, description, canonical, OpenGraph and
 * the Twitter card. `metadataBase` in the root layout turns the relative
 * canonical into an absolute URL.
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
}: PageMetadataInput): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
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
    url: absoluteUrl(path),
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
});
