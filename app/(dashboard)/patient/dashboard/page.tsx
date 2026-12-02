import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AppointmentStatusBadge } from "@/components/dashboard/AppointmentStatusBadge";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { getSession } from "@/lib/actions";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/prisma/prisma";
import { Calendar, ClipboardList, FileText, Home, Plus } from "lucide-react";
import Link from "next/link";

export default async function PatientDashboardPage() {
  const session = await getSession();
  const userId = session?.session.user.id;
  const now = new Date();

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
        title="داشبورد بیمار"
        description={`${session.session.user.name} عزیز، به پنل کاربری خوش آمدید`}
        actions={
          <>
            <Button asChild>
              <Link href="/patient/book">
                <Plus className="h-4 w-4" aria-hidden="true" />
                رزرو نوبت جدید
              </Link>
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

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">نوبت‌های پیش رو</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingCount}</div>
            <p className="text-xs text-muted-foreground">نوبت‌های آینده شما</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">نوبت‌های گذشته</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pastCount}</div>
            <p className="text-xs text-muted-foreground">تاریخچه نوبت‌ها</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">نسخه‌های من</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{prescriptionsCount}</div>
            <p className="text-xs text-muted-foreground">نسخه‌های ثبت‌شده</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">نوبت بعدی شما</CardTitle>
            <CardDescription>نزدیک‌ترین نوبت فعال شما</CardDescription>
          </CardHeader>
          <CardContent>
            {nextAppointment ? (
              <div className="space-y-2 text-sm">
                <p className="font-medium">{nextAppointment.doctor.user.name}</p>
                <p className="text-muted-foreground">
                  {nextAppointment.doctor.specialty}
                </p>
                <p>{formatDateTime(nextAppointment.scheduledAt)}</p>
                <AppointmentStatusBadge status={nextAppointment.status} />
                {nextAppointment.reason && (
                  <p className="text-muted-foreground">
                    علت مراجعه: {nextAppointment.reason}
                  </p>
                )}
              </div>
            ) : (
              <EmptyList
                title="نوبت فعالی ندارید"
                description="برای مراجعه به پزشک، یک نوبت جدید رزرو کنید."
                action={
                  <Button asChild size="sm">
                    <Link href="/patient/book">رزرو نوبت</Link>
                  </Button>
                }
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">آخرین نسخه‌ها</CardTitle>
            <CardDescription>نسخه‌هایی که پزشکان برای شما نوشته‌اند</CardDescription>
          </CardHeader>
          <CardContent>
            {prescriptions.length > 0 ? (
              <ul className="space-y-3 text-sm">
                {prescriptions.map((prescription) => (
                  <li key={prescription.id} className="rounded-md border p-3">
                    <p className="font-medium">
                      {prescription.diagnosis ?? "نسخه پزشکی"}
                    </p>
                    <p className="text-muted-foreground">
                      {prescription.doctor.user.name} —{" "}
                      {formatDateTime(prescription.issuedAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyList
                title="هنوز نسخه‌ای ندارید"
                description="بعد از ویزیت، نسخه‌های پزشک در این بخش نمایش داده می‌شود."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
