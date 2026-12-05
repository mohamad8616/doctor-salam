import { AddDoctorForm } from "@/components/dashboard/AddDoctorForm";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { prisma } from "@/prisma/prisma";
import { Home } from "lucide-react";
import Link from "next/link";

export default async function AdminDoctorsPage() {
  const [doctors, categories] = await Promise.all([
    prisma.doctorProfile.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        category: { select: { name: true } },
        _count: { select: { appointments: true, prescriptions: true } },
      },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const { t, locale } = await getI18n();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("مدیریت پزشکان")}
        description={t("افزودن پزشک جدید و مشاهده پزشکان ثبت‌شده")}
        actions={
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="h-4 w-4" aria-hidden="true" />
              {t("صفحه اصلی")}
            </Link>
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("افزودن پزشک")}</CardTitle>
          <CardDescription>
            {t("با این فرم یک حساب پزشک همراه با پروفایل تخصصی ساخته می‌شود.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AddDoctorForm categories={categories} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("لیست پزشکان")}</CardTitle>
          <CardDescription>{t("تمام پزشکان ثبت‌شده در سیستم")}</CardDescription>
        </CardHeader>
        <CardContent>
          {doctors.length > 0 ? (
            <ul className="divide-y">
              {doctors.map((doctor) => (
                <li
                  key={doctor.id}
                  className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{doctor.user.name}</p>
                    <p className="text-muted-foreground" dir="ltr">
                      {doctor.user.email}
                    </p>
                    <p className="text-muted-foreground">
                      {doctor.specialty}
                      {doctor.category ? ` — ${doctor.category.name}` : ""}
                      {doctor.licenseId
                        ? ` — ${t("نظام پزشکی: {id}", { id: doctor.licenseId })}`
                        : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t("{appointments} نوبت — {prescriptions} نسخه — عضویت از {date}", {
                        appointments: doctor._count.appointments,
                        prescriptions: doctor._count.prescriptions,
                        date: formatDate(doctor.createdAt, locale),
                      })}
                    </p>
                  </div>
                  <Badge variant={doctor.verified ? "default" : "outline"}>
                    {doctor.verified ? t("تایید شده") : t("در انتظار تایید")}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyList
              title={t("هنوز پزشکی ثبت نشده است")}
              description={t(
                "از فرم بالا اولین پزشک را اضافه کنید، یا یک بیمار را از صفحه بیماران ارتقا دهید."
              )}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
