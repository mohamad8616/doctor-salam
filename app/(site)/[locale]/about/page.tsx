import { Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AboutSectionBand } from "@/components/about/AboutSectionBand";
import { Button } from "@/components/ui/button";
import { getAboutPage } from "@/lib/about";
import { getI18n, type LocaleParams } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";

// One page per language, built ahead of time and refreshed on a timer, so a
// visitor never waits for the database.
export const dynamic = "force-static";
export const revalidate = 300;

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { t, locale } = await getI18n(params);
  const { page } = await getAboutPage();
  return pageMetadata({
    title: page?.title ?? t("درباره ما"),
    description: page?.subtitle ?? t("درباره سیستم نوبت دهی آنلاین"),
    path: "/about",
    locale,
  });
}

/** Public about page: hero copy plus alternating text/photo bands. */
export default async function AboutPage({ params }: LocaleParams) {
  const { t } = await getI18n(params);
  const { page, sections } = await getAboutPage();

  return (
    <div className="container mx-auto space-y-20 px-4 py-16">
      <header className="mx-auto max-w-3xl space-y-4 text-center">
        <h1 className="text-4xl font-bold sm:text-5xl">
          {page?.title ?? t("درباره ما")}
        </h1>
        {page?.subtitle && (
          <p className="text-lg text-muted-foreground">{page.subtitle}</p>
        )}
      </header>

      {sections.length > 0 && (
        <div className="mx-auto max-w-5xl space-y-16 lg:space-y-24">
          {sections.map((section, index) => (
            <AboutSectionBand
              key={section.id}
              section={section}
              index={index}
            />
          ))}
        </div>
      )}

      <section className="mx-auto max-w-5xl rounded-3xl border bg-primary/5 px-6 py-12 text-center">
        <h2 className="text-2xl font-bold sm:text-3xl">
          {t("همین حالا نوبت خود را رزرو کنید")}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          {t("جستجوی پزشک، مرکز درمانی و رزرو نوبت، همه در یک جا.")}
        </p>
        <Button asChild size="lg" className="mt-6">
          <Link href="/find">
            <Search className="me-2 h-4 w-4" aria-hidden="true" />
            {t("جستجو و رزرو نوبت")}
          </Link>
        </Button>
      </section>
    </div>
  );
}
