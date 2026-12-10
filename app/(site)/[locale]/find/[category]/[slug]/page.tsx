import { MapPin, Phone, Search, Stethoscope } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CommentSection } from "@/components/comments/CommentSection";
import { EntityPhoto } from "@/components/media/EntityPhoto";
import { DoctorCard } from "@/components/specialties/DoctorCard";
import { BackButton } from "@/components/ui/back-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { facilityIcon } from "@/lib/facility-icons";
import { getFindCategory } from "@/lib/find-categories";
import { JsonLd } from "@/components/seo/json-ld";
import { getI18n } from "@/lib/i18n/server";
import { prisma } from "@/prisma/prisma";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

// One page per language, built ahead of time and refreshed on a timer, so a
// visitor never waits for the database.
export const revalidate = 300;

type PageProps = {
  params: Promise<{ locale: string; category: string; slug: string }>;
};

/**
 * One facility (hospital, clinic, pharmacy, lab or paraclinical centre) with
 * every doctor who works there, each with a booking link. The segment matches
 * either the stored slug or the facility name.
 */
const decodeSegment = (segment: string) => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
};

const loadFacility = async (categorySlug: string, facilityParam: string) => {
  const section = getFindCategory(categorySlug);
  if (!section?.facilityType) return null;

  const wanted = decodeSegment(facilityParam);

  const facility = await prisma.facility.findFirst({
    where: {
      type: section.facilityType,
      OR: [{ slug: wanted }, { name: wanted }],
    },
  });

  if (!facility) return null;

  const doctors = await prisma.doctorFacility.findMany({
    where: { facilityId: facility.id },
    orderBy: { doctor: { user: { name: "asc" } } },
    select: {
      id: true,
      role: true,
      doctor: {
        select: {
          id: true,
          specialty: true,
          bio: true,
          licenseId: true,
          verified: true,
          user: { select: { name: true, image: true } },
          // Only this facility, so the doctor card links back to this page.
          facilities: {
            where: { facilityId: facility.id },
            select: {
              role: true,
              facility: { select: { name: true, slug: true, type: true } },
            },
          },
        },
      },
    },
  });

  return { section, facility, doctors };
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { category, slug } = await params;
  const { t, locale } = await getI18n(params);
  const found = await loadFacility(category, slug);

  if (!found) {
    return pageMetadata({
      title: t("مرکز درمانی پیدا نشد"),
      description: t("این مرکز درمانی در سیستم ثبت نشده است."),
      path: `/find/${category}/${slug}`,
      locale,
      noIndex: true,
    });
  }

  return pageMetadata({
    title: found.facility.name,
    description:
      found.facility.description ??
      t("پزشکان این مرکز و رزرو نوبت در {name}", {
        name: found.facility.name,
      }),
    path: `/find/${category}/${slug}`,
    locale,
  });
}

export default async function FacilityPage({ params }: PageProps) {
  const { category, slug } = await params;
  const { t } = await getI18n(params);
  const found = await loadFacility(category, slug);

  if (!found) notFound();

  const { section, facility, doctors } = found;
  const Icon = facilityIcon(facility.type);

  return (
    <div className="container mx-auto px-4 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "MedicalClinic",
          name: facility.name,
          description: facility.description ?? undefined,
          image: facility.image ?? undefined,
          url: absoluteUrl(`/find/${section.slug}/${facility.slug}`),
          telephone: facility.phone ?? undefined,
          address: {
            "@type": "PostalAddress",
            addressLocality: facility.city,
            streetAddress: facility.address,
          },
        }}
      />
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <BackButton fallbackHref={`/find/${section.slug}`} />
            <Button asChild variant="ghost">
              <Link href={`/find/${section.slug}`}>
                <Search className="me-2 h-4 w-4" aria-hidden="true" />
                {t("بازگشت به جستجو")}
              </Link>
            </Button>
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <EntityPhoto
              src={facility.image}
              alt={facility.name}
              icon={Icon}
              className="h-20 w-20 rounded-2xl"
            />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-bold">{facility.name}</h1>
                {facility.verified && (
                  <Badge variant="outline">{t("تایید شده")}</Badge>
                )}
              </div>
              <p className="flex items-start gap-2 text-muted-foreground">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {facility.city} — {facility.address}
                </span>
              </p>
              {facility.description && (
                <p className="max-w-3xl leading-7 text-muted-foreground">
                  {facility.description}
                </p>
              )}
              {facility.phone && (
                <Button asChild variant="outline" size="sm">
                  <a href={`tel:${facility.phone}`} dir="ltr">
                    <Phone className="me-2 h-4 w-4" aria-hidden="true" />
                    {facility.phone}
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>

        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <Stethoscope className="h-5 w-5 text-primary" aria-hidden="true" />
              {t("پزشکان این مرکز")}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t(
                "پزشک مورد نظر را انتخاب کنید و نوبت خود را در {name} رزرو کنید.",
                { name: facility.name }
              )}
            </p>
          </div>

          {doctors.length > 0 ? (
            <div className="reveal grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {doctors.map((entry) => (
                <DoctorCard key={entry.id} doctor={entry.doctor} t={t} />
              ))}
            </div>
          ) : (
            <StatusPage
              icon={Stethoscope}
              title={t("در حال حاضر پزشکی در این مرکز ثبت نشده است.")}
              description={t(
                "به‌زودی پزشکان این مرکز اضافه می‌شوند. تا آن زمان می‌توانید از صفحه رزرو نوبت پزشک دیگری انتخاب کنید."
              )}
              actions={
                <Button asChild>
                  <Link href="/patient/book">{t("رزرو نوبت")}</Link>
                </Button>
              }
            />
          )}
        </section>

        <CommentSection
          target={{ facilityId: facility.id }}
          path={`/find/${section.slug}/${facility.slug}`}
        />
      </div>
    </div>
  );
}
