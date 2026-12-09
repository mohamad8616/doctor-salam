import Footer from "@/components/footer/Footer";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { LanguageWelcome } from "@/components/i18n/LanguageWelcome";
import { BackToTop } from "@/components/ui/back-to-top";
import { SkipLink } from "@/components/ui/skip-link";
import { HTML_LANG } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { prisma } from "@/prisma/prisma";
import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import Navbar from "../components/navbar/Navbar";
import { ThemeProvider } from "../components/theme/ThemeProvider";
import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["latin", "arabic"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-vazirmatn",
  display: "swap",
});

const OG_LOCALE = { fa: "fa_IR", ckb: "ckb_IQ", en: "en_GB" } as const;

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getI18n();
  const title = t("سیستم نوبت دهی آنلاین");
  const description = t(
    "سیستم نوبت دهی آنلاین برای مطب پزشکان، بیمارستان‌ها، کلینیک‌ها و مراکز درمانی"
  );

  return {
    title: {
      default: title,
      template: `%s | ${title}`,
    },
    description,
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
  const { locale, dir } = await getI18n();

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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>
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
              <LanguageWelcome />
            </main>
            <BackToTop />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
