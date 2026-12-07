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
import { getSpecialties } from "@/lib/specialties";
import { specialtyIcon } from "@/lib/specialty-icons";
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
    include: {
      doctors: {
        orderBy: { doctor: { user: { name: "asc" } } },
        select: {
          id: true,
          role: true,
          doctor: {
            select: {
              id: true,
              specialty: true,
              user: { select: { name: true } },
            },
          },
        },
      },
    },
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
                {facility.doctors.length > 0 && (
                  <div className="space-y-2 border-t pt-3">
                    <p className="text-sm font-medium">
                      {t("پزشکان این مرکز")}
                    </p>
                    <ul className="space-y-1.5">
                      {facility.doctors.map((entry) => (
                        <li
                          key={entry.id}
                          className="flex flex-wrap items-baseline gap-x-2 text-sm"
                        >
                          <Link
                            href={`/patient/book?doctor=${entry.doctor.id}`}
                            className="font-medium text-primary hover:underline"
                          >
                            {entry.doctor.user.name}
                          </Link>
                          <span className="text-xs text-muted-foreground">
                            {entry.doctor.specialty}
                            {entry.role ? ` — ${entry.role}` : ""}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardHeader>

              {facility.phone && (
                <CardContent>
                  <Button asChild variant="outline" className="w-full">
                    <a href={`tel:${facility.phone}`} dir="ltr">
                      <Phone className="me-2 h-4 w-4" aria-hidden="true" />
                      {facility.phone}
                    </a>
                  </Button>
                </CardContent>
              )}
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
