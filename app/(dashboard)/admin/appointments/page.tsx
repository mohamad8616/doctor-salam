import { AppointmentStatusBadge } from "@/components/dashboard/AppointmentStatusBadge";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { prisma } from "@/prisma/prisma";
import { Home } from "lucide-react";
import Link from "next/link";

export default async function AdminAppointmentsPage() {
  const appointments = await prisma.appointment.findMany({
    orderBy: { scheduledAt: "desc" },
    take: 100,
    include: {
      patient: { select: { name: true } },
      doctor: { include: { user: { select: { name: true } } } },
    },
  });
  const { t, locale } = await getI18n();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("مدیریت نوبت‌ها")}
        description={t("مشاهده تمام نوبت‌های ثبت‌شده در سیستم")}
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
          <CardTitle className="text-lg">{t("لیست نوبت‌ها")}</CardTitle>
          <CardDescription>
            {t("۱۰۰ نوبت آخر، از جدید به قدیم")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {appointments.length > 0 ? (
            <ul className="divide-y">
              {appointments.map((appointment) => (
                <li
                  key={appointment.id}
                  className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">
                      {appointment.patientName ?? appointment.patient.name}
                    </p>
                    {appointment.patientPhone && (
                      <p className="text-muted-foreground" dir="ltr">
                        {appointment.patientPhone}
                      </p>
                    )}
                    <p className="text-muted-foreground">
                      {t("پزشک:")} {appointment.doctor.user.name} —{" "}
                      {appointment.doctor.specialty}
                    </p>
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
              title={t("نوبتی ثبت نشده است")}
              description={t(
                "وقتی بیماران نوبت بگیرند، در این بخش نمایش داده می‌شود."
              )}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
