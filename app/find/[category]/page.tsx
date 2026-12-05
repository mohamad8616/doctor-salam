import { Search, Stethoscope, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DoctorCard } from "@/components/specialties/DoctorCard";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusPage } from "@/components/ui/status-page";
import { getFindCategory } from "@/lib/find-categories";
import { getI18n } from "@/lib/i18n/server";
import { SPECIALTIES } from "@/lib/specialties";
import { prisma } from "@/prisma/prisma";

type PageProps = {
  params: Promise<{ category: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { category } = await params;
  const { t } = await getI18n();
  const found = getFindCategory(category);
  return { title: found ? t(found.title) : t("دسته‌بندی پیدا نشد") };
}

export default async function FindCategoryPage({ params }: PageProps) {
  const { category } = await params;
  const { t } = await getI18n();
  const found = getFindCategory(category);

  if (!found) {
    notFound();
  }

  // Specialists are real data: list every specialty and every doctor.
  if (category === "specialists") {
    const doctors = await prisma.doctorProfile.findMany({
      orderBy: { user: { name: "asc" } },
      select: {
        id: true,
        specialty: true,
        bio: true,
        licenseId: true,
        verified: true,
        user: { select: { name: true } },
        category: { select: { name: true } },
      },
    });

    const doctorsPerCategory = new Map<string, number>();
    for (const doctor of doctors) {
      const name = doctor.category?.name;
      if (name) {
        doctorsPerCategory.set(name, (doctorsPerCategory.get(name) ?? 0) + 1);
      }
    }

    return (
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="space-y-3">
            <BackButton fallbackHref="/find" />
            <h1 className="text-3xl font-bold">{t("متخصصین")}</h1>
            <p className="text-lg text-muted-foreground">
              {t("تخصص را انتخاب کنید یا از فهرست پزشکان نوبت بگیرید.")}
            </p>
          </div>

          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <Stethoscope className="h-5 w-5 text-primary" aria-hidden="true" />
              {t("تخصص‌های پزشکی")}
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {SPECIALTIES.map((specialty) => {
                const Icon = specialty.icon;
                return (
                  <Link
                    key={specialty.slug}
                    href={`/specialties/${specialty.slug}`}
                    className="group"
                  >
                    <Card className="h-full transition-colors group-hover:bg-accent">
                      <CardHeader className="space-y-2">
                        <Icon
                          className="h-5 w-5 text-primary"
                          aria-hidden="true"
                        />
                        <CardTitle className="text-sm font-medium">
                          {t(specialty.name)}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                          {t("{count} پزشک", {
                            count: doctorsPerCategory.get(specialty.name) ?? 0,
                          })}
                        </p>
                      </CardHeader>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <Users className="h-5 w-5 text-primary" aria-hidden="true" />
              {t("همه پزشکان")}
            </h2>
            {doctors.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {doctors.map((doctor) => (
                  <DoctorCard key={doctor.id} doctor={doctor} t={t} />
                ))}
              </div>
            ) : (
              <StatusPage
                icon={Stethoscope}
                title={t("در حال حاضر پزشکی در این تخصص ثبت نشده است.")}
                description={t(
                  "به‌زودی پزشکان این تخصص اضافه می‌شوند. تا آن زمان می‌توانید از صفحه رزرو نوبت پزشک دیگری انتخاب کنید."
                )}
                actions={
                  <Button asChild>
                    <Link href="/patient/book">{t("رزرو نوبت")}</Link>
                  </Button>
                }
              />
            )}
          </section>

          <Button asChild variant="ghost">
            <Link href="/find">
              <Search className="me-2 h-4 w-4" aria-hidden="true" />
              {t("بازگشت به جستجو")}
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const Icon = found.icon;
  const title = t(found.title);

  return (
    <StatusPage
      icon={Icon}
      title={t("{category}: هنوز موردی ثبت نشده است", { category: title })}
      description={t(
        "در حال حاضر هیچ {category} در سیستم ثبت نشده. به‌محض اضافه شدن، در همین صفحه قابل مشاهده و جستجو خواهد بود.",
        { category: title }
      )}
      hint={t("برای دیدن بقیه دسته‌بندی‌ها به صفحه جستجو برگردید.")}
      actions={
        <>
          <Button asChild>
            <Link href="/find">
              <Search className="me-2 h-4 w-4" aria-hidden="true" />
              {t("بازگشت به جستجو")}
            </Link>
          </Button>
          <BackButton fallbackHref="/find" />
        </>
      }
    />
  );
}
