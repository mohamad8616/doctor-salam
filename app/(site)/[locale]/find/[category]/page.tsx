import { MapPin, Phone, Search, Stethoscope, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EntityPhoto } from "@/components/media/EntityPhoto";
import { DoctorCard } from "@/components/specialties/DoctorCard";
import { BackButton } from "@/components/ui/back-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StatusPage } from "@/components/ui/status-page";
import { facilityIcon } from "@/lib/facility-icons";
import { getFindCategory } from "@/lib/find-categories";
import { getI18n } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";
import { prisma } from "@/prisma/prisma";
import { getSpecialties } from "@/lib/specialties";
import { specialtyIcon } from "@/lib/specialty-icons";

// One page per language, built ahead of time and refreshed on a timer, so a
// visitor never waits for the database.
export const revalidate = 300;

/** One page per section of the search area; the list is fixed in code. */
type PageProps = {
  params: Promise<{ locale: string; category: string }>;
};


export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { category } = await params;
  const { t, locale } = await getI18n(params);
  const found = getFindCategory(category);

  if (!found) {
    return pageMetadata({
      title: t("دسته‌بندی پیدا نشد"),
      description: t("این بخش از جستجو وجود ندارد."),
      path: `/find/${category}`,
      locale,
      noIndex: true,
    });
  }

  return pageMetadata({
    title: t(found.title),
    description: t(found.description),
    path: `/find/${category}`,
    locale,
  });
}

export default async function FindCategoryPage({ params }: PageProps) {
  const { category } = await params;
  const { t } = await getI18n(params);
  const found = getFindCategory(category);

  if (!found) {
    notFound();
  }

  const Icon = found.icon;
  const title = t(found.title);

  // Specialists are doctors: list every specialty plus every doctor.
  if (!found.facilityType) {
    const [specialties, doctors] = await Promise.all([
      getSpecialties(),
      prisma.doctorProfile.findMany({
        orderBy: { user: { name: "asc" } },
        select: {
          id: true,
          specialty: true,
          bio: true,
          licenseId: true,
          verified: true,
          user: { select: { name: true, image: true } },
          category: { select: { name: true } },
          facilities: {
            orderBy: { facility: { name: "asc" } },
            select: {
              role: true,
              facility: { select: { name: true, slug: true, type: true } },
            },
          },
        },
      }),
    ]);

    return (
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="space-y-3">
            <BackButton fallbackHref="/find" />
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="text-lg text-muted-foreground">
              {t("تخصص را انتخاب کنید یا از فهرست پزشکان نوبت بگیرید.")}
            </p>
          </div>

          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <Stethoscope className="h-5 w-5 text-primary" aria-hidden="true" />
              {t("تخصص‌های پزشکی")}
            </h2>
            <div className="reveal grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {specialties.map((specialty) => {
                const SpecialtyIcon = specialtyIcon(specialty.icon);
                return (
                  <Link
                    key={specialty.id}
                    href={`/specialties/${specialty.slug}`}
                    className="group"
                  >
                    <Card className="card-lift h-full transition-colors group-hover:bg-accent">
                      <CardHeader className="space-y-2">
                        <SpecialtyIcon
                          className="h-5 w-5 text-primary transition-transform duration-300 ease-out group-hover:scale-110"
                          aria-hidden="true"
                        />
                        <CardTitle className="text-sm font-medium">
                          {t(specialty.name)}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                          {t("{count} پزشک", {
                            count: specialty._count.doctors,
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
              <div className="reveal grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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

  // Hospitals, clinics, pharmacies, labs and paraclinical centres.
  const facilities = await prisma.facility.findMany({
    where: { type: found.facilityType },
    orderBy: [{ city: "asc" }, { name: "asc" }],
    include: { _count: { select: { doctors: true } } },
  });

  if (facilities.length === 0) {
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

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="space-y-3">
          <BackButton fallbackHref="/find" />
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{title}</h1>
              <p className="text-sm text-muted-foreground">
                {t("{count} مورد ثبت شده", { count: facilities.length })}
              </p>
            </div>
          </div>
          <p className="text-lg text-muted-foreground">
            {t(found.description)}
          </p>
        </div>

        <div className="reveal grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {facilities.map((facility) => (
            <Card
              key={facility.id}
              id={facility.slug}
              className="card-lift flex flex-col scroll-mt-24"
            >
              <CardHeader className="flex-1 space-y-3">
                <EntityPhoto
                  src={facility.image}
                  alt={facility.name}
                  icon={facilityIcon(facility.type)}
                  className="h-12 w-12 rounded-xl"
                />
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="text-lg">{facility.name}</CardTitle>
                  {facility.verified && (
                    <Badge variant="outline" className="shrink-0">
                      {t("تایید شده")}
                    </Badge>
                  )}
                </div>
                <CardDescription className="flex items-start gap-2">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {facility.city} — {facility.address}
                  </span>
                </CardDescription>
                {facility.description && (
                  <p className="text-sm leading-6 text-muted-foreground">
                    {facility.description}
                  </p>
                )}
                {facility._count.doctors > 0 && (
                  <p className="flex items-center gap-1.5 border-t pt-3 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" aria-hidden="true" />
                    {t("{count} پزشک", { count: facility._count.doctors })}
                  </p>
                )}
              </CardHeader>

              <CardContent className="space-y-2">
                <Button asChild className="w-full">
                  <Link href={`/find/${category}/${facility.slug}`}>
                    <Stethoscope className="me-2 h-4 w-4" aria-hidden="true" />
                    {t("مشاهده جزئیات و پزشکان")}
                  </Link>
                </Button>
                {facility.phone && (
                  <Button asChild variant="outline" className="w-full">
                    <a href={`tel:${facility.phone}`} dir="ltr">
                      <Phone className="me-2 h-4 w-4" aria-hidden="true" />
                      {facility.phone}
                    </a>
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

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
