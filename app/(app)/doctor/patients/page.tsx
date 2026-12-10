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
import { FilePlus2, Home } from "lucide-react";
import Link from "next/link";

export default async function DoctorPatientsPage() {
  const profile = await getCurrentDoctorProfile();
  if (!profile) return <NoDoctorProfile />;

  const { t, locale } = await getI18n();

  const [pending, appointments] = await Promise.all([
    prisma.appointment.findMany({
      where: { doctorId: profile.id, status: "PENDING" },
      orderBy: { scheduledAt: "asc" },
      include: { patient: { select: { name: true, email: true } } },
    }),
    prisma.appointment.findMany({
      where: { doctorId: profile.id },
      orderBy: { scheduledAt: "desc" },
      include: { patient: { select: { id: true, name: true, email: true } } },
    }),
  ]);

  // One row per patient, with their latest visit and how many visits they had.
  const patients = new Map<
    string,
    {
      id: string;
      name: string;
      email: string;
      visits: number;
      lastAppointmentId: string;
      lastScheduledAt: Date;
      lastStatus: (typeof appointments)[number]["status"];
    }
  >();

  for (const appointment of appointments) {
    const existing = patients.get(appointment.patientId);
    if (existing) {
      existing.visits += 1;
      continue;
    }
    patients.set(appointment.patientId, {
      id: appointment.patientId,
      name: appointment.patient.name,
      email: appointment.patient.email,
      visits: 1,
      lastAppointmentId: appointment.id,
      lastScheduledAt: appointment.scheduledAt,
      lastStatus: appointment.status,
    });
  }

  const patientList = [...patients.values()];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("بیماران من")}
        description={t(
          "درخواست‌های پذیرش و بیمارانی که با شما نوبت گرفته‌اند"
        )}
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
          <CardTitle className="text-lg">
            {t("درخواست‌های در انتظار پذیرش")}
          </CardTitle>
          <CardDescription>
            {t(
              "با پذیرش بیمار، نوبت او تایید می‌شود و می‌توانید برایش نسخه بنویسید."
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pending.length > 0 ? (
            <ul className="divide-y">
              {pending.map((appointment) => (
                <li
                  key={appointment.id}
                  className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{appointment.patient.name}</p>
                    <p className="text-muted-foreground" dir="ltr">
                      {appointment.patient.email}
                    </p>
                    <p>{formatDateTime(appointment.scheduledAt, locale)}</p>
                    {appointment.reason && (
                      <p className="text-muted-foreground">
                        {t("علت مراجعه:")} {appointment.reason}
                      </p>
                    )}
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
              title={t("درخواست پذیرشی وجود ندارد")}
              description={t(
                "درخواست‌های جدید بیماران در این بخش نمایش داده می‌شوند."
              )}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("لیست بیماران")}</CardTitle>
          <CardDescription>
            {t("همه بیمارانی که با شما نوبت داشته‌اند")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {patientList.length > 0 ? (
            <ul className="divide-y">
              {patientList.map((patient) => (
                <li
                  key={patient.id}
                  className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{patient.name}</p>
                    <p className="text-muted-foreground" dir="ltr">
                      {patient.email}
                    </p>
                    <p className="text-muted-foreground">
                      {t("{count} نوبت — آخرین نوبت: {date}", {
                        count: patient.visits,
                        date: formatDateTime(patient.lastScheduledAt, locale),
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <AppointmentStatusBadge status={patient.lastStatus} />
                    {patient.lastStatus !== "CANCELLED" && (
                      <Button asChild size="sm" variant="outline">
                        <Link
                          href={`/doctor/prescriptions?appointment=${patient.lastAppointmentId}`}
                        >
                          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                          {t("نوشتن نسخه")}
                        </Link>
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyList
              title={t("هنوز بیماری ندارید")}
              description={t(
                "بعد از رزرو نوبت توسط بیماران، نام آن‌ها در این بخش نمایش داده می‌شود."
              )}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
