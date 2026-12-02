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
import { prisma } from "@/prisma/prisma";
import { CalendarCheck, Clock, FileText, Home, Users } from "lucide-react";
import Link from "next/link";

export default async function DoctorDashboardPage() {
  const profile = await getCurrentDoctorProfile();
  if (!profile) return <NoDoctorProfile />;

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
        title="داشبورد پزشک"
        description={`خوش آمدید دکتر ${profile.user.name} — ${profile.specialty}`}
        actions={
          <>
            <Button asChild>
              <Link href="/doctor/patients">بیماران من</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">
                <Home className="h-4 w-4" aria-hidden="true" />
                بازگشت به صفحه اصلی
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">در انتظار پذیرش</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pending.length}</div>
            <p className="text-xs text-muted-foreground">درخواست‌های تاییدنشده</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">نوبت‌های امروز</CardTitle>
            <CalendarCheck className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayAppointments.length}</div>
            <p className="text-xs text-muted-foreground">برنامه امروز شما</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">بیماران</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{patients.length}</div>
            <p className="text-xs text-muted-foreground">بیماران ثبت‌شده برای شما</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">نسخه‌ها</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{prescriptionsCount}</div>
            <p className="text-xs text-muted-foreground">نسخه‌های نوشته‌شده</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">درخواست‌های پذیرش</CardTitle>
            <CardDescription>بیماران منتظر تایید شما</CardDescription>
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
                        {formatDateTime(appointment.scheduledAt)}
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
                title="درخواست جدیدی ندارید"
                description="وقتی بیماری نوبت بگیرد، در این بخش نمایش داده می‌شود."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">برنامه امروز</CardTitle>
            <CardDescription>نوبت‌های امروز شما</CardDescription>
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
                        {formatDateTime(appointment.scheduledAt)}
                      </p>
                    </div>
                    <AppointmentStatusBadge status={appointment.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyList
                title="امروز نوبتی ندارید"
                description="نوبت‌های آینده در بخش «نوبت‌ها» قابل مشاهده است."
                action={
                  <Button asChild size="sm" variant="outline">
                    <Link href="/doctor/appointments">مشاهده همه نوبت‌ها</Link>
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
