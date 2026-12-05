import { CalendarPlus, Search, Stethoscope } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
import { getI18n } from "@/lib/i18n/server";
import { getSpecialty } from "@/lib/specialties";
import { prisma } from "@/prisma/prisma";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { t } = await getI18n();
  const specialty = getSpecialty(slug);

  if (!specialty) return { title: t("دسته‌بندی پیدا نشد") };

  return {
    title: t("متخصصان {specialty}", { specialty: t(specialty.name) }),
    description: t(
      "پزشکان این تخصص را ببینید و برای هر کدام نوبت رزرو کنید."
    ),
  };
}

// Public listing of one specialty's doctors, reached from the footer tiles.
export default async function SpecialtyPage({ params }: PageProps) {
  const { slug } = await params;
  const { t } = await getI18n();
  const specialty = getSpecialty(slug);

  if (!specialty) notFound();

  const doctors = await prisma.doctorProfile.findMany({
    where: { category: { name: specialty.name } },
    orderBy: { user: { name: "asc" } },
    select: {
      id: true,
      specialty: true,
      bio: true,
      licenseId: true,
      verified: true,
      user: { select: { name: true } },
    },
  });

  const Icon = specialty.icon;
  const title = t(specialty.name);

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
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <Card key={doctor.id} className="flex flex-col">
                <CardHeader className="flex-1 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <Stethoscope
                          className="h-5 w-5"
                          aria-hidden="true"
                        />
                      </div>
                      <div>
                        <CardTitle className="text-lg">
                          {doctor.user.name}
                        </CardTitle>
                        <CardDescription>{doctor.specialty}</CardDescription>
                      </div>
                    </div>
                    {doctor.verified && (
                      <Badge variant="outline" className="shrink-0">
                        {t("تایید شده")}
                      </Badge>
                    )}
                  </div>

                  {doctor.bio && (
                    <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
                      {doctor.bio}
                    </p>
                  )}
                </CardHeader>

                <CardContent className="space-y-3">
                  {doctor.licenseId && (
                    <p className="text-xs text-muted-foreground">
                      {t("نظام پزشکی: {id}", { id: doctor.licenseId })}
                    </p>
                  )}
                  <Button asChild className="w-full">
                    <Link href={`/patient/book?doctor=${doctor.id}`}>
                      <CalendarPlus
                        className="me-2 h-4 w-4"
                        aria-hidden="true"
                      />
                      {t("رزرو نوبت")}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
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
