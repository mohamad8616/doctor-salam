import { AddDoctorForm } from "@/components/dashboard/AddDoctorForm";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { prisma } from "@/prisma/prisma";
import { Home } from "lucide-react";
import Link from "next/link";

export default async function AdminDoctorsPage() {
  const [doctors, categories] = await Promise.all([
    prisma.doctorProfile.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        category: { select: { name: true } },
        _count: { select: { appointments: true, prescriptions: true } },
      },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="مدیریت پزشکان"
        description="افزودن پزشک جدید و مشاهده پزشکان ثبت‌شده"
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
          <CardTitle className="text-lg">افزودن پزشک</CardTitle>
          <CardDescription>
            با این فرم یک حساب پزشک همراه با پروفایل تخصصی ساخته می‌شود.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AddDoctorForm categories={categories} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">لیست پزشکان</CardTitle>
          <CardDescription>تمام پزشکان ثبت‌شده در سیستم</CardDescription>
        </CardHeader>
        <CardContent>
          {doctors.length > 0 ? (
            <ul className="divide-y">
              {doctors.map((doctor) => (
                <li
                  key={doctor.id}
                  className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 text-sm">
                    <p className="font-medium">{doctor.user.name}</p>
                    <p className="text-muted-foreground" dir="ltr">
                      {doctor.user.email}
                    </p>
                    <p className="text-muted-foreground">
                      {doctor.specialty}
                      {doctor.category ? ` — ${doctor.category.name}` : ""}
                      {doctor.licenseId ? ` — نظام پزشکی: ${doctor.licenseId}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {doctor._count.appointments} نوبت — {doctor._count.prescriptions} نسخه
                      — عضویت از {formatDate(doctor.createdAt)}
                    </p>
                  </div>
                  <Badge variant={doctor.verified ? "default" : "outline"}>
                    {doctor.verified ? "تایید شده" : "در انتظار تایید"}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyList
              title="هنوز پزشکی ثبت نشده است"
              description="از فرم بالا اولین پزشک را اضافه کنید، یا یک بیمار را از صفحه بیماران ارتقا دهید."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
