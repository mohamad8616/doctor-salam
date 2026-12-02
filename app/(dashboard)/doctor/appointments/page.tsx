import { AppointmentActions } from "@/components/dashboard/AppointmentActions";
import { AppointmentStatusBadge } from "@/components/dashboard/AppointmentStatusBadge";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { NoDoctorProfile } from "@/components/dashboard/NoDoctorProfile";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentDoctorProfile } from "@/lib/doctor-profile";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/prisma/prisma";
import { Home } from "lucide-react";
import Link from "next/link";

export default async function DoctorAppointmentsPage() {
  const profile = await getCurrentDoctorProfile();
  if (!profile) return <NoDoctorProfile />;

  const appointments = await prisma.appointment.findMany({
    where: { doctorId: profile.id },
    orderBy: { scheduledAt: "desc" },
    include: { patient: { select: { name: true, email: true } } },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="نوبت‌های من"
        description="مدیریت نوبت‌هایی که بیماران برای شما ثبت کرده‌اند"
        actions={
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="h-4 w-4" aria-hidden="true" />
              صفحه اصلی
            </Link>
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">لیست نوبت‌ها</CardTitle>
          <CardDescription>پذیرش بیمار یا بستن ویزیت از همین بخش انجام می‌شود.</CardDescription>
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
                    <p className="font-medium">{appointment.patient.name}</p>
                    <p className="text-muted-foreground" dir="ltr">
                      {appointment.patient.email}
                    </p>
                    <p>{formatDateTime(appointment.scheduledAt)}</p>
                    {appointment.reason && (
                      <p className="text-muted-foreground">
                        علت مراجعه: {appointment.reason}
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
              title="هنوز نوبتی ثبت نشده است"
              description="بیماران می‌توانند از پنل خود برای شما نوبت بگیرند."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
