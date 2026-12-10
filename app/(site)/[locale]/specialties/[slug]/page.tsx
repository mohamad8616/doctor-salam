import { Search, Stethoscope } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DoctorCard } from "@/components/specialties/DoctorCard";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { getI18n } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";
import { getSpecialtyBySlug } from "@/lib/specialties";
import { specialtyIcon } from "@/lib/specialty-icons";
import { prisma } from "@/prisma/prisma";

// One page per language, built ahead of time and refreshed on a timer, so a
// visitor never waits for the database.
export const dynamic = "force-static";
export const revalidate = 300;

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

const loadSpecialty = async (slug: string) => {
  const category = await getSpecialtyBySlug(slug);
  return category ? { category, icon: specialtyIcon(category.icon) } : null;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { t, locale } = await getI18n(params);
  const specialty = await loadSpecialty(slug);

  if (!specialty) {
    return pageMetadata({
      title: t("دسته‌بندی پیدا نشد"),
      description: t("این تخصص وجود ندارد."),
      path: `/specialties/${slug}`,
      locale,
      noIndex: true,
    });
  }

  return pageMetadata({
    title: t("متخصصان {specialty}", { specialty: t(specialty.category.name) }),
    description: t(
      "پزشکان این تخصص را ببینید و برای هر کدام نوبت رزرو کنید."
    ),
    path: `/specialties/${slug}`,
    locale,
  });
}

// Public listing of one specialty's doctors, reached from the footer tiles and
// the search area. The specialty itself comes from the `category` table.
export default async function SpecialtyPage({ params }: PageProps) {
  const { slug } = await params;
  const { t } = await getI18n(params);
  const specialty = await loadSpecialty(slug);

  if (!specialty) notFound();

  const doctors = await prisma.doctorProfile.findMany({
    where: { categoryId: specialty.category.id },
    orderBy: { user: { name: "asc" } },
    select: {
      id: true,
      specialty: true,
      bio: true,
      licenseId: true,
      verified: true,
      user: { select: { name: true, image: true } },
      facilities: {
        orderBy: { facility: { name: "asc" } },
        select: {
          role: true,
          facility: { select: { name: true, slug: true, type: true } },
        },
      },
    },
  });

  const Icon = specialty.icon;
  const title = t(specialty.category.name);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-center gap-3">
          <BackButton fallbackHref="/find" />
          <Button asChild variant="ghost">
            <Link href="/find">
              <Search className="me-2 h-4 w-4" aria-hidden="true" />
              {t("بازگشت به جستجو")}
            </Link>
          </Button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">
                {t("متخصصان {specialty}", { specialty: title })}
              </h1>
              <p className="text-sm text-muted-foreground">
                {t("{count} پزشک در این تخصص", { count: doctors.length })}
              </p>
            </div>
          </div>
          <p className="text-lg text-muted-foreground">
            {t("پزشکان این تخصص را ببینید و برای هر کدام نوبت رزرو کنید.")}
          </p>
        </div>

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
              <>
                <Button asChild>
                  <Link href="/patient/book">{t("رزرو نوبت")}</Link>
                </Button>
                <BackButton fallbackHref="/find" />
              </>
            }
          />
        )}
      </div>
    </div>
  );
}
