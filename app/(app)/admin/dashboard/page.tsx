import { AppointmentStatusBadge } from "@/components/dashboard/AppointmentStatusBadge";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { prisma } from "@/prisma/prisma";
import {
  Calendar,
  FolderTree,
  Home,
  Stethoscope,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const [
    doctorsCount,
    patientsCount,
    appointmentsCount,
    categoriesCount,
    recentAppointments,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "DOCTOR" } }),
    prisma.user.count({ where: { role: "PATIENT" } }),
    prisma.appointment.count(),
    prisma.category.count(),
    prisma.appointment.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        patient: { select: { name: true } },
        doctor: { include: { user: { select: { name: true } } } },
      },
    }),
  ]);
  const { t, locale } = await getI18n();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("داشبورد مدیریت")}
        description={t("خوش آمدید به پنل مدیریت سیستم")}
        actions={
          <>
            <Button asChild>
              <Link href="/admin/doctors">
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                {t("افزودن پزشک")}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">
                <Home className="h-4 w-4" aria-hidden="true" />
                {t("بازگشت به صفحه اصلی")}
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("تعداد پزشکان")}</CardTitle>
            <Stethoscope className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doctorsCount}</div>
            <p className="text-xs text-muted-foreground">
              {t("پزشکان فعال در سیستم")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("تعداد بیماران")}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{patientsCount}</div>
            <p className="text-xs text-muted-foreground">
              {t("بیماران ثبت‌نام‌شده")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("کل نوبت‌ها")}</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{appointmentsCount}</div>
            <p className="text-xs text-muted-foreground">
              {t("تمام نوبت‌های ثبت‌شده")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("دسته‌بندی‌ها")}
            </CardTitle>
            <FolderTree className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categoriesCount}</div>
            <p className="text-xs text-muted-foreground">
              {t("دسته‌بندی‌های تخصصی")}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("نوبت‌های اخیر")}</CardTitle>
            <CardDescription>
              {t("آخرین نوبت‌های ثبت‌شده در سیستم")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentAppointments.length > 0 ? (
              <ul className="divide-y">
                {recentAppointments.map((appointment) => (
                  <li
                    key={appointment.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="space-y-1">
                      <p className="font-medium">{appointment.patient.name}</p>
                      <p className="text-muted-foreground">
                        {appointment.doctor.user.name} —{" "}
                        {formatDateTime(appointment.scheduledAt, locale)}
                      </p>
                    </div>
                    <AppointmentStatusBadge status={appointment.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyList
                title={t("هنوز نوبتی ثبت نشده است")}
                description={t(
                  "وقتی بیماران نوبت بگیرند، آخرین نوبت‌ها در این بخش نمایش داده می‌شود."
                )}
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("دسترسی سریع")}</CardTitle>
            <CardDescription>{t("کارهای رایج مدیریت")}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            <Button asChild variant="outline" className="justify-start">
              <Link href="/admin/doctors">{t("مدیریت پزشکان")}</Link>
            </Button>
            <Button asChild variant="outline" className="justify-start">
              <Link href="/admin/patients">{t("ارتقای بیمار به پزشک")}</Link>
            </Button>
            <Button asChild variant="outline" className="justify-start">
              <Link href="/admin/categories">{t("مدیریت دسته‌بندی‌ها")}</Link>
            </Button>
            <Button asChild variant="outline" className="justify-start">
              <Link href="/admin/appointments">{t("مشاهده نوبت‌ها")}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
