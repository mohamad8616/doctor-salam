import "@/app/globals.css";
import { RootShell } from "@/components/layout/root-shell";
import { LOCALES } from "@/lib/i18n/config";
import { getI18n, type LocaleParams } from "@/lib/i18n/server";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import type { Metadata, Viewport } from "next";

const OG_LOCALE = { fa: "fa_IR", ckb: "ckb_IQ", en: "en_GB" } as const;

/** Browser chrome on mobile: the brand teal and the light/dark pair. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7fbfa" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1216" },
  ],
  colorScheme: "light dark",
};

/**
 * Three prerendered copies of the public site: `/fa`, `/en` and `/ckb`. The
 * pages read their language from this parameter, not from a cookie, so Next can
 * build them once and serve the HTML from the CDN.
 */
export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

// Only those three addresses exist; anything else is a 404.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { t, locale } = await getI18n(params);
  const title = t(SITE_NAME);
  const description = t(SITE_DESCRIPTION);

  return {
    title: {
      default: title,
      template: `%s | ${title}`,
    },
    description,
    applicationName: title,
    authors: [{ name: title }],
    creator: title,
    publisher: title,
    metadataBase: new URL(absoluteUrl("")),
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    openGraph: {
      type: "website",
      locale: OG_LOCALE[locale],
      url: "/",
      title,
      description,
      siteName: title,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
    },
  };
}

export default async function SiteLayout({
  children,
  params,
}: LocaleParams & { children: React.ReactNode }) {
  const { locale, dir, t } = await getI18n(params);

  return (
    <RootShell
      locale={locale}
      dir={dir}
      siteName={t(SITE_NAME)}
      siteDescription={t(SITE_DESCRIPTION)}
    >
      {children}
    </RootShell>
  );
}
