import Footer from "@/components/footer/Footer";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { LanguageWelcomeLazy } from "@/components/i18n/LanguageWelcomeLazy";
import { BackToTop } from "@/components/ui/back-to-top";
import { SkipLink } from "@/components/ui/skip-link";
import { HTML_LANG } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { prisma } from "@/prisma/prisma";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/seo";
import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import Navbar from "../components/navbar/Navbar";
import { ThemeProvider } from "../components/theme/ThemeProvider";
import "./globals.css";

// Vazirmatn is a variable font: loading the 100–900 range as one file instead of
// nine static weights removes eight downloads from the first paint.
const vazirmatn = Vazirmatn({
  subsets: ["latin", "arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
  preload: true,
});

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

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getI18n();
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
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    ),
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, dir, t } = await getI18n();
  const siteName = t(SITE_NAME);
  const siteDescription = t(SITE_DESCRIPTION);

  // The footer previews the first few admin-managed categories and lists the
  // health blog categories; both come from the database.
  const [categories, healthCategories] = await Promise.all([
    prisma.category.findMany({
      where: { slug: { not: null } },
      orderBy: { createdAt: "asc" },
      take: 4,
      select: { slug: true, name: true, icon: true },
    }),
    prisma.blogCategory.findMany({
      orderBy: { createdAt: "asc" },
      select: { slug: true, name: true, icon: true },
    }),
  ]);
  const specialtyTiles = categories.flatMap((category) =>
    category.slug
      ? [{ slug: category.slug, name: category.name, icon: category.icon }]
      : []
  );

  return (
    <html
      lang={HTML_LANG[locale]}
      dir={dir}
      className={vazirmatn.variable}
      suppressHydrationWarning
    >
      {/* next/font self-hosts the font files, so no connection to Google is
          needed before the first paint. */}
      <body className="antialiased" suppressHydrationWarning>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "@id": `${siteUrl()}/#website`,
                name: siteName,
                description: siteDescription,
                url: siteUrl(),
                inLanguage: HTML_LANG[locale],
                publisher: { "@id": `${siteUrl()}/#organization` },
              },
              {
                "@type": "MedicalOrganization",
                "@id": `${siteUrl()}/#organization`,
                name: siteName,
                description: siteDescription,
                url: siteUrl(),
                logo: `${siteUrl()}/logo.png`,
              },
            ],
          }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <I18nProvider initialLocale={locale}>
            <SkipLink />
            <main id="main-content" tabIndex={-1}>
              <Navbar />
              {children}
              <Footer
                specialties={specialtyTiles}
                healthCategories={healthCategories}
              />
              <LanguageWelcomeLazy />
            </main>
            <BackToTop />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
