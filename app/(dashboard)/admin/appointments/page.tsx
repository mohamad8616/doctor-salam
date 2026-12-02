import { AppointmentStatusBadge } from "@/components/dashboard/AppointmentStatusBadge";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="مدیریت نوبت‌ها"
        description="مشاهده تمام نوبت‌های ثبت‌شده در سیستم"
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
          <CardDescription>۱۰۰ نوبت آخر، از جدید به قدیم</CardDescription>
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
                    <p className="text-muted-foreground">
                      پزشک: {appointment.doctor.user.name} — {appointment.doctor.specialty}
                    </p>
                    <p className="text-muted-foreground">
                      {formatDateTime(appointment.scheduledAt)}
                    </p>
                  </div>
                  <AppointmentStatusBadge status={appointment.status} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyList
              title="نوبتی ثبت نشده است"
              description="وقتی بیماران نوبت بگیرند، در این بخش نمایش داده می‌شود."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
