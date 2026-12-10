import { EmptyList } from "@/components/dashboard/EmptyList";
import { NoDoctorProfile } from "@/components/dashboard/NoDoctorProfile";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { PrescriptionForm } from "@/components/dashboard/PrescriptionForm";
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
import { Home } from "lucide-react";
import Link from "next/link";

export default async function DoctorPrescriptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ appointment?: string }>;
}) {
  const profile = await getCurrentDoctorProfile();
  if (!profile) return <NoDoctorProfile />;

  const { appointment: selectedAppointment } = await searchParams;
  const { t, locale } = await getI18n();

  const [appointments, prescriptions] = await Promise.all([
    prisma.appointment.findMany({
      where: {
        doctorId: profile.id,
        status: { in: ["CONFIRMED", "COMPLETED"] },
      },
      orderBy: { scheduledAt: "desc" },
      include: { patient: { select: { name: true } } },
      take: 50,
    }),
    prisma.prescription.findMany({
      where: { doctorId: profile.id },
      orderBy: { issuedAt: "desc" },
      include: { patient: { select: { name: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("نسخه‌های پزشکی")}
        description={t(
          "برای بیماران پذیرش‌شده نسخه بنویسید و نسخه‌های قبلی را ببینید"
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
          <CardTitle className="text-lg">{t("نوشتن نسخه جدید")}</CardTitle>
          <CardDescription>
            {t(
              "تشخیص بیماری و داروهای تجویزی را وارد کنید؛ نسخه در پنل بیمار نمایش داده می‌شود."
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PrescriptionForm
            defaultAppointmentId={selectedAppointment}
            appointments={appointments.map((appointment) => ({
              id: appointment.id,
              patientName: appointment.patient.name,
              scheduledAt: formatDateTime(appointment.scheduledAt, locale),
            }))}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("نسخه‌های ثبت‌شده")}</CardTitle>
          <CardDescription>
            {t("تمام نسخه‌هایی که برای بیماران خود نوشته‌اید")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {prescriptions.length > 0 ? (
            <ul className="divide-y">
              {prescriptions.map((prescription) => (
                <li key={prescription.id} className="space-y-2 py-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">
                      {prescription.patient.name} —{" "}
                      {prescription.diagnosis ?? t("بدون تشخیص")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(prescription.issuedAt, locale)}
                    </p>
                  </div>
                  <p className="whitespace-pre-line text-muted-foreground">
                    {prescription.notes}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyList
              title={t("هنوز نسخه‌ای ننوشته‌اید")}
              description={t(
                "پس از پذیرش بیمار، از فرم بالا برای او نسخه ثبت کنید."
              )}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
