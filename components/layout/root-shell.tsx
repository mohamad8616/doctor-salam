import Footer from "@/components/footer/Footer";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { LanguageWelcomeLazy } from "@/components/i18n/LanguageWelcomeLazy";
import { JsonLd } from "@/components/seo/json-ld";
import { BackToTop } from "@/components/ui/back-to-top";
import { SkipLink } from "@/components/ui/skip-link";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { getFooterData } from "@/lib/footer-data";
import { HTML_LANG, type Locale } from "@/lib/i18n/config";
import { siteUrl } from "@/lib/seo";
import type { ReactNode } from "react";
import { Vazirmatn } from "next/font/google";
import Navbar from "@/components/navbar/Navbar";

// Vazirmatn is a variable font: loading the 100–900 range as one file instead of
// nine static weights removes eight downloads from the first paint.
const vazirmatn = Vazirmatn({
  subsets: ["latin", "arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
  preload: true,
});

/**
 * The `<html>` shell shared by the two root layouts: the public site (which has
 * the language in the URL) and the signed-in area (which reads it from the
 * cookie). Both need their own root layout because the public pages live under
 * `app/(site)/[locale]` and the dashboards do not.
 */
export const RootShell = async ({
  locale,
  dir,
  siteName,
  siteDescription,
  children,
}: {
  locale: Locale;
  dir: "rtl" | "ltr";
  siteName: string;
  siteDescription: string;
  children: ReactNode;
}) => {
  // The footer previews the first few admin-managed categories and lists the
  // health blog categories; both come from the database, cached by tag.
  const { categories, healthCategories } = await getFooterData();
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
};
