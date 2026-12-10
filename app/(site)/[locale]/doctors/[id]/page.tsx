import { Building2, CalendarPlus, Search, Stethoscope } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CommentSection } from "@/components/comments/CommentSection";
import { EntityPhoto } from "@/components/media/EntityPhoto";
import { BackButton } from "@/components/ui/back-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { JsonLd } from "@/components/seo/json-ld";
import { getFindCategoryByFacilityType } from "@/lib/find-categories";
import { getI18n } from "@/lib/i18n/server";
import { prisma } from "@/prisma/prisma";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

// One page per language, built ahead of time and refreshed on a timer, so a
// visitor never waits for the database.
export const revalidate = 300;

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

const loadDoctor = (id: string) =>
  prisma.doctorProfile.findUnique({
    where: { id },
    select: {
      id: true,
      specialty: true,
      bio: true,
      licenseId: true,
      verified: true,
      user: { select: { name: true, image: true } },
      category: { select: { name: true, slug: true } },
      facilities: {
        orderBy: { facility: { name: "asc" } },
        select: {
          role: true,
          facility: { select: { name: true, slug: true, type: true, city: true } },
        },
      },
    },
  });

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const { t, locale } = await getI18n(params);
  const doctor = await loadDoctor(id);

  if (!doctor) {
    return pageMetadata({
      title: t("پزشک پیدا نشد"),
      description: t("این پزشک در سیستم ثبت نشده است."),
      path: `/doctors/${id}`,
      locale,
      noIndex: true,
    });
  }

  return pageMetadata({
    title: doctor.user.name,
    description:
      doctor.bio ??
      t("پروفایل {name} و رزرو نوبت آنلاین", { name: doctor.user.name }),
    path: `/doctors/${id}`,
    locale,
  });
}

/**
 * Public doctor profile: specialty, bio, licence, the centres the doctor works
 * at, a booking button and the comment/rating block.
 */
export default async function DoctorPage({ params }: PageProps) {
  const { id } = await params;
  const { t } = await getI18n(params);
  const doctor = await loadDoctor(id);

  if (!doctor) notFound();

  return (
    <div className="container mx-auto px-4 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Physician",
          name: doctor.user.name,
          description: doctor.bio ?? undefined,
          image: doctor.user.image ?? undefined,
          url: absoluteUrl(`/doctors/${doctor.id}`),
          medicalSpecialty: doctor.specialty,
          identifier: doctor.licenseId ?? undefined,
          worksFor: doctor.facilities.map(({ facility }) => ({
            "@type": "MedicalClinic",
            name: facility.name,
            address: { "@type": "PostalAddress", addressLocality: facility.city },
          })),
        }}
      />
      <div className="mx-auto max-w-4xl space-y-10">
        <div className="flex flex-wrap items-center gap-3">
          <BackButton fallbackHref="/find" />
          <Button asChild variant="ghost">
            <Link href="/find/specialists">
              <Search className="me-2 h-4 w-4" aria-hidden="true" />
              {t("بازگشت به جستجو")}
            </Link>
          </Button>
        </div>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <EntityPhoto
            src={doctor.user.image}
            alt={doctor.user.name ?? ""}
            icon={Stethoscope}
            className="h-20 w-20 rounded-2xl"
          />
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold">{doctor.user.name}</h1>
              {doctor.verified && (
                <Badge variant="outline">{t("تایید شده")}</Badge>
              )}
            </div>
            <p className="text-muted-foreground">{doctor.specialty}</p>
            {doctor.category && (
              <p className="text-sm text-muted-foreground">
                {t("تخصص")}:{" "}
                <Link
                  href={`/specialties/${doctor.category.slug}`}
                  className="text-primary hover:underline"
                >
                  {t(doctor.category.name)}
                </Link>
              </p>
            )}
            {doctor.licenseId && (
              <p className="text-xs text-muted-foreground">
                {t("نظام پزشکی: {id}", { id: doctor.licenseId })}
              </p>
            )}
          </div>
          <Button asChild className="shrink-0">
            <Link href={`/patient/book?doctor=${doctor.id}`}>
              <CalendarPlus className="me-2 h-4 w-4" aria-hidden="true" />
              {t("رزرو نوبت")}
            </Link>
          </Button>
        </div>

        {doctor.bio && (
          <section className="space-y-2">
            <h2 className="text-xl font-semibold">{t("درباره پزشک")}</h2>
            <p className="leading-8 text-muted-foreground">{doctor.bio}</p>
          </section>
        )}

        {doctor.facilities.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xl font-semibold">{t("مراکز فعالیت")}</h2>
            <Card>
              <CardContent className="space-y-2 pt-6">
                {doctor.facilities.map(({ role, facility }) => {
                  const section = getFindCategoryByFacilityType(facility.type);
                  return (
                    <div
                      key={facility.slug}
                      className="flex flex-wrap items-center justify-between gap-2 border-b pb-2 last:border-0 last:pb-0"
                    >
                      <span className="flex items-center gap-2 text-sm">
                        <Building2
                          className="h-4 w-4 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                        {section ? (
                          <Link
                            href={`/find/${section.slug}/${facility.slug}`}
                            className="text-primary hover:underline"
                          >
                            {facility.name}
                          </Link>
                        ) : (
                          facility.name
                        )}
                        <span className="text-muted-foreground">
                          — {facility.city}
                        </span>
                      </span>
                      {role && (
                        <span className="text-xs text-muted-foreground">
                          {role}
                        </span>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </section>
        )}

        <CommentSection
          target={{ doctorId: doctor.id }}
          path={`/doctors/${doctor.id}`}
        />
      </div>
    </div>
  );
}
