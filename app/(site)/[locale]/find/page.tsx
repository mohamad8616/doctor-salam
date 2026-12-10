import { FacilityType } from "@prisma/client";
import { Search } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { findCategories } from "@/lib/find-categories";
import { getI18n, type LocaleParams } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";
import { prisma } from "@/prisma/prisma";

// One page per language, built ahead of time and refreshed on a timer, so a
// visitor never waits for the database.
export const dynamic = "force-static";
export const revalidate = 300;

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { t, locale } = await getI18n(params);
  return pageMetadata({
    title: t("جستجو"),
    description: t("جستجوی پزشکان، بیمارستان‌ها، کلینیک‌ها و مراکز درمانی"),
    path: "/find",
    locale,
  });
}

export default async function FindPage({ params }: LocaleParams) {
  const { t } = await getI18n(params);

  const [doctorCount, facilityGroups] = await Promise.all([
    prisma.doctorProfile.count(),
    prisma.facility.groupBy({ by: ["type"], _count: { _all: true } }),
  ]);

  const facilityCounts = new Map<FacilityType, number>(
    facilityGroups.map((group) => [group.type, group._count._all])
  );

  const countFor = (category: (typeof findCategories)[number]) =>
    category.facilityType
      ? (facilityCounts.get(category.facilityType) ?? 0)
      : doctorCount;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">{t("جستجو و پیدا کردن")}</h1>
          <p className="text-lg text-muted-foreground">
            {t("جستجوی پزشکان، بیمارستان‌ها، کلینیک‌ها و مراکز درمانی")}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("جستجو")}</CardTitle>
            <CardDescription>
              {t("جستجوی پزشک، مرکز درمانی یا تخصص")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                type="search"
                placeholder={t("جستجو...")}
                className="flex-1"
              />
              <Button>
                <Search className="h-4 w-4 me-2" />
                {t("جستجو")}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div>
          <h2 className="text-2xl font-bold mb-6">{t("دسته‌بندی‌ها")}</h2>
          <div className="reveal grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {findCategories.map((category) => {
              const Icon = category.icon;
              return (
                <Card key={category.slug} className="card-lift group">
                  <CardHeader>
                    <Icon className="mb-2 h-10 w-10 text-primary transition-transform duration-300 ease-out group-hover:scale-110" />
                    <CardTitle>{t(category.title)}</CardTitle>
                    <CardDescription>{t(category.description)}</CardDescription>
                    <p className="text-sm font-medium text-primary">
                      {category.facilityType
                        ? t("{count} مورد ثبت شده", {
                            count: countFor(category),
                          })
                        : t("{count} پزشک", { count: countFor(category) })}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full" asChild>
                      <Link href={`/find/${category.slug}`}>{t("مشاهده")}</Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
