import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BackButton } from "@/components/ui/back-button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { getI18n, type LocaleParams } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";
import { getSpecialties } from "@/lib/specialties";
import { specialtyIcon } from "@/lib/specialty-icons";

// One page per language, built ahead of time and refreshed on a timer, so a
// visitor never waits for the database.
export const dynamic = "force-static";
export const revalidate = 300;

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { t, locale } = await getI18n(params);
  return pageMetadata({
    title: t("همه تخصص‌های پزشکی"),
    description: t(
      "تخصص مورد نظر خود را انتخاب کنید و پزشکان آن را ببینید."
    ),
    path: "/specialties",
    locale,
  });
}

// Index of every specialty in the database, so the footer can stay short and
// still link to the full list.
export default async function SpecialtiesPage({ params }: LocaleParams) {
  const { t } = await getI18n(params);
  const specialties = await getSpecialties();

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="space-y-3">
          <BackButton fallbackHref="/find" />
          <h1 className="text-3xl font-bold">{t("همه تخصص‌های پزشکی")}</h1>
          <p className="text-lg text-muted-foreground">
            {t("تخصص مورد نظر خود را انتخاب کنید و پزشکان آن را ببینید.")}
          </p>
        </div>

        <div className="reveal grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {specialties.map((specialty) => {
            const Icon = specialtyIcon(specialty.icon);
            return (
              <Link
                key={specialty.id}
                href={`/specialties/${specialty.slug}`}
                className="group"
              >
                <Card className="card-lift h-full transition-colors group-hover:bg-accent">
                  <CardHeader className="flex flex-row items-center gap-3 space-y-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 ease-out group-hover:scale-110">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <CardTitle className="text-sm font-medium">
                        {t(specialty.name)}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {t("{count} پزشک", {
                          count: specialty._count.doctors,
                        })}
                      </p>
                    </div>
                    <ChevronLeft
                      className="ms-auto h-4 w-4 shrink-0 text-muted-foreground ltr:rotate-180"
                      aria-hidden="true"
                    />
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
