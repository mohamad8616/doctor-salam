import { AppointmentActions } from "@/components/dashboard/AppointmentActions";
import { AppointmentStatusBadge } from "@/components/dashboard/AppointmentStatusBadge";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { NoDoctorProfile } from "@/components/dashboard/NoDoctorProfile";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCurrentDoctorProfile } from "@/lib/doctor-profile";
import { formatDateTime } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { prisma } from "@/prisma/prisma";
import { CalendarCheck, Clock, FileText, Home, Users } from "lucide-react";
import Link from "next/link";

export default async function DoctorDashboardPage() {
  const profile = await getCurrentDoctorProfile();
  if (!profile) return <NoDoctorProfile />;

  const { t, locale } = await getI18n();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date(startOfToday);
  endOfToday.setDate(endOfToday.getDate() + 1);

  const [pending, todayAppointments, patients, prescriptionsCount] =
    await Promise.all([
      prisma.appointment.findMany({
        where: { doctorId: profile.id, status: "PENDING" },
        orderBy: { scheduledAt: "asc" },
        take: 5,
        include: { patient: { select: { name: true } } },
      }),
      prisma.appointment.findMany({
        where: {
          doctorId: profile.id,
          scheduledAt: { gte: startOfToday, lt: endOfToday },
          status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] },
        },
        orderBy: { scheduledAt: "asc" },
        include: { patient: { select: { name: true } } },
      }),
      prisma.appointment.findMany({
        where: { doctorId: profile.id },
        select: { patientId: true },
        distinct: ["patientId"],
      }),
      prisma.prescription.count({ where: { doctorId: profile.id } }),
    ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("داشبورد پزشک")}
        description={t("خوش آمدید دکتر {name} — {specialty}", {
          name: profile.user.name,
          specialty: profile.specialty,
        })}
        actions={
          <>
            <Button asChild>
              <Link href="/doctor/patients">{t("بیماران من")}</Link>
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
            <CardTitle className="text-sm font-medium">
              {t("در انتظار پذیرش")}
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pending.length}</div>
            <p className="text-xs text-muted-foreground">
              {t("درخواست‌های تاییدنشده")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("نوبت‌های امروز")}
            </CardTitle>
            <CalendarCheck className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayAppointments.length}</div>
            <p className="text-xs text-muted-foreground">{t("برنامه امروز شما")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("بیماران")}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{patients.length}</div>
            <p className="text-xs text-muted-foreground">
              {t("بیماران ثبت‌شده برای شما")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("نسخه‌ها")}</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{prescriptionsCount}</div>
            <p className="text-xs text-muted-foreground">
              {t("نسخه‌های نوشته‌شده")}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("درخواست‌های پذیرش")}</CardTitle>
            <CardDescription>{t("بیماران منتظر تایید شما")}</CardDescription>
          </CardHeader>
          <CardContent>
            {pending.length > 0 ? (
              <ul className="divide-y">
                {pending.map((appointment) => (
                  <li
                    key={appointment.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="space-y-1">
                      <p className="font-medium">{appointment.patient.name}</p>
                      <p className="text-muted-foreground">
                        {formatDateTime(appointment.scheduledAt, locale)}
                      </p>
                    </div>
                    <AppointmentActions
                      appointmentId={appointment.id}
                      status={appointment.status}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyList
                title={t("درخواست جدیدی ندارید")}
                description={t(
                  "وقتی بیماری نوبت بگیرد، در این بخش نمایش داده می‌شود."
                )}
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("برنامه امروز")}</CardTitle>
            <CardDescription>{t("نوبت‌های امروز شما")}</CardDescription>
          </CardHeader>
          <CardContent>
            {todayAppointments.length > 0 ? (
              <ul className="divide-y">
                {todayAppointments.map((appointment) => (
                  <li
                    key={appointment.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="space-y-1">
                      <p className="font-medium">{appointment.patient.name}</p>
                      <p className="text-muted-foreground">
                        {formatDateTime(appointment.scheduledAt, locale)}
                      </p>
                    </div>
                    <AppointmentStatusBadge status={appointment.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyList
                title={t("امروز نوبتی ندارید")}
                description={t(
                  "نوبت‌های آینده در بخش «نوبت‌ها» قابل مشاهده است."
                )}
                action={
                  <Button asChild size="sm" variant="outline">
                    <Link href="/doctor/appointments">
                      {t("مشاهده همه نوبت‌ها")}
                    </Link>
                  </Button>
                }
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
