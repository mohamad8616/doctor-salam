import { BookingForm } from "@/components/dashboard/BookingForm";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/prisma/prisma";
import { Home } from "lucide-react";
import Link from "next/link";

export default async function PatientBookPage() {
  const doctors = await prisma.doctorProfile.findMany({
    orderBy: { user: { name: "asc" } },
    select: {
      id: true,
      specialty: true,
      user: { select: { name: true } },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="رزرو نوبت"
        description="پزشک، تاریخ و ساعت مراجعه را انتخاب کنید"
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
          <CardTitle className="text-lg">فرم درخواست نوبت</CardTitle>
          <CardDescription>
            درخواست شما با وضعیت «در انتظار تایید» ثبت می‌شود و پزشک آن را می‌پذیرد.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BookingForm
            doctors={doctors.map((doctor) => ({
              id: doctor.id,
              name: doctor.user.name,
              specialty: doctor.specialty,
            }))}
          />
        </CardContent>
      </Card>
    </div>
  );
}
