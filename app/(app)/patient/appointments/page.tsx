import { AppointmentStatusBadge } from "@/components/dashboard/AppointmentStatusBadge";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSession } from "@/lib/actions";
import { formatDateTime } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { prisma } from "@/prisma/prisma";
import { Home, Plus } from "lucide-react";
import Link from "next/link";

export default async function PatientAppointmentsPage() {
  const session = await getSession();
  const userId = session?.session.user.id;
  const { t, locale } = await getI18n();
  if (!userId) return null;

  const appointments = await prisma.appointment.findMany({
    where: { patientId: userId },
    orderBy: { scheduledAt: "desc" },
    include: {
      doctor: { include: { user: { select: { name: true } } } },
      prescriptions: { select: { id: true } },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("نوبت‌های من")}
        description={t("تمام نوبت‌های شما و وضعیت تایید آن‌ها")}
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
                {t("صفحه اصلی")}
              </Link>
            </Button>
          </>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("لیست نوبت‌ها")}</CardTitle>
          <CardDescription>
            {t("نوبت‌ها از جدید به قدیم مرتب شده‌اند")}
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
                    <p className="font-medium">{appointment.doctor.user.name}</p>
                    <p className="text-muted-foreground">
                      {appointment.doctor.specialty} —{" "}
                      {formatDateTime(appointment.scheduledAt, locale)}
                    </p>
                    {appointment.reason && (
                      <p className="text-muted-foreground">
                        {t("علت مراجعه:")} {appointment.reason}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <AppointmentStatusBadge status={appointment.status} />
                    {appointment.prescriptions.length > 0 && (
                      <Button asChild size="sm" variant="outline">
                        <Link href="/patient/prescriptions">
                          {t("مشاهده نسخه")}
                        </Link>
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyList
              title={t("هنوز نوبتی ثبت نکرده‌اید")}
              description={t(
                "با رزرو نوبت، درخواست شما برای پزشک ارسال می‌شود و پس از تایید او نمایش داده می‌شود."
              )}
              action={
                <Button asChild size="sm">
                  <Link href="/patient/book">{t("رزرو نوبت")}</Link>
                </Button>
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
