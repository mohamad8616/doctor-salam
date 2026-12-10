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
import { getSession } from "@/lib/actions";
import { formatDateTime } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { prisma } from "@/prisma/prisma";
import { Calendar, ClipboardList, FileText, Home, Plus } from "lucide-react";
import Link from "next/link";

export default async function PatientDashboardPage() {
  const session = await getSession();
  const userId = session?.session.user.id;
  const now = new Date();
  const { t, locale } = await getI18n();

  if (!userId) return null;

  const [upcomingCount, pastCount, prescriptionsCount, nextAppointment, prescriptions] =
    await Promise.all([
      prisma.appointment.count({
        where: {
          patientId: userId,
          scheduledAt: { gte: now },
          status: { in: ["PENDING", "CONFIRMED"] },
        },
      }),
      prisma.appointment.count({
        where: {
          patientId: userId,
          OR: [
            { status: { in: ["COMPLETED", "CANCELLED"] } },
            { scheduledAt: { lt: now } },
          ],
        },
      }),
      prisma.prescription.count({ where: { patientId: userId } }),
      prisma.appointment.findFirst({
        where: {
          patientId: userId,
          scheduledAt: { gte: now },
          status: { in: ["PENDING", "CONFIRMED"] },
        },
        orderBy: { scheduledAt: "asc" },
        include: {
          doctor: {
            include: { user: { select: { name: true } } },
          },
        },
      }),
      prisma.prescription.findMany({
        where: { patientId: userId },
        orderBy: { issuedAt: "desc" },
        take: 3,
        include: { doctor: { include: { user: { select: { name: true } } } } },
      }),
    ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("داشبورد بیمار")}
        description={t("{name} عزیز، به پنل کاربری خوش آمدید", {
          name: session.session.user.name,
        })}
        actions={
          <>
            <Button asChild>
              <Link href="/patient/book">
                <Plus className="h-4 w-4" aria-hidden="true" />
                {t("رزرو نوبت جدید")}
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

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("نوبت‌های پیش رو")}
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingCount}</div>
            <p className="text-xs text-muted-foreground">
              {t("نوبت‌های آینده شما")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("نوبت‌های گذشته")}
            </CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pastCount}</div>
            <p className="text-xs text-muted-foreground">{t("تاریخچه نوبت‌ها")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("نسخه‌های من")}
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{prescriptionsCount}</div>
            <p className="text-xs text-muted-foreground">
              {t("نسخه‌های ثبت‌شده")}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("نوبت بعدی شما")}</CardTitle>
            <CardDescription>{t("نزدیک‌ترین نوبت فعال شما")}</CardDescription>
          </CardHeader>
          <CardContent>
            {nextAppointment ? (
              <div className="space-y-2 text-sm">
                <p className="font-medium">{nextAppointment.doctor.user.name}</p>
                <p className="text-muted-foreground">
                  {nextAppointment.doctor.specialty}
                </p>
                <p>{formatDateTime(nextAppointment.scheduledAt, locale)}</p>
                <AppointmentStatusBadge status={nextAppointment.status} />
                {nextAppointment.reason && (
                  <p className="text-muted-foreground">
                    {t("علت مراجعه:")} {nextAppointment.reason}
                  </p>
                )}
              </div>
            ) : (
              <EmptyList
                title={t("نوبت فعالی ندارید")}
                description={t("برای مراجعه به پزشک، یک نوبت جدید رزرو کنید.")}
                action={
                  <Button asChild size="sm">
                    <Link href="/patient/book">{t("رزرو نوبت")}</Link>
                  </Button>
                }
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("آخرین نسخه‌ها")}</CardTitle>
            <CardDescription>
              {t("نسخه‌هایی که پزشکان برای شما نوشته‌اند")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {prescriptions.length > 0 ? (
              <ul className="space-y-3 text-sm">
                {prescriptions.map((prescription) => (
                  <li key={prescription.id} className="rounded-md border p-3">
                    <p className="font-medium">
                      {prescription.diagnosis ?? t("نسخه پزشکی")}
                    </p>
                    <p className="text-muted-foreground">
                      {prescription.doctor.user.name} —{" "}
                      {formatDateTime(prescription.issuedAt, locale)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyList
                title={t("هنوز نسخه‌ای ندارید")}
                description={t(
                  "بعد از ویزیت، نسخه‌های پزشک در این بخش نمایش داده می‌شود."
                )}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
