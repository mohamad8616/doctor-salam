import { AppointmentActions } from "@/components/dashboard/AppointmentActions";
import { AppointmentStatusBadge } from "@/components/dashboard/AppointmentStatusBadge";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { NoDoctorProfile } from "@/components/dashboard/NoDoctorProfile";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentDoctorProfile } from "@/lib/doctor-profile";
import { formatDateTime } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { prisma } from "@/prisma/prisma";
import { Home } from "lucide-react";
import Link from "next/link";

export default async function DoctorAppointmentsPage() {
  const profile = await getCurrentDoctorProfile();
  if (!profile) return <NoDoctorProfile />;

  const { t, locale } = await getI18n();

  const appointments = await prisma.appointment.findMany({
    where: { doctorId: profile.id },
    orderBy: { scheduledAt: "desc" },
    include: { patient: { select: { name: true, email: true } } },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("نوبت‌های من")}
        description={t("مدیریت نوبت‌هایی که بیماران برای شما ثبت کرده‌اند")}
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
            {t("پذیرش بیمار یا بستن ویزیت از همین بخش انجام می‌شود.")}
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
                    <p className="text-muted-foreground" dir="ltr">
                      {appointment.patient.email}
                    </p>
                    {appointment.patientPhone && (
                      <p className="text-muted-foreground" dir="ltr">
                        {appointment.patientPhone}
                      </p>
                    )}
                    <p>{formatDateTime(appointment.scheduledAt, locale)}</p>
                    {appointment.reason && (
                      <p className="text-muted-foreground">
                        {t("علت مراجعه:")} {appointment.reason}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <AppointmentStatusBadge status={appointment.status} />
                    <AppointmentActions
                      appointmentId={appointment.id}
                      status={appointment.status}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyList
              title={t("هنوز نوبتی ثبت نشده است")}
              description={t(
                "بیماران می‌توانند از پنل خود برای شما نوبت بگیرند."
              )}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
