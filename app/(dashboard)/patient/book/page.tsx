import { BookingForm } from "@/components/dashboard/BookingForm";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getI18n } from "@/lib/i18n/server";
import { prisma } from "@/prisma/prisma";
import { Home } from "lucide-react";
import Link from "next/link";

export default async function PatientBookPage({
  searchParams,
}: {
  searchParams: Promise<{ doctor?: string }>;
}) {
  const { doctor: requestedDoctorId } = await searchParams;
  const doctors = await prisma.doctorProfile.findMany({
    orderBy: { user: { name: "asc" } },
    select: {
      id: true,
      specialty: true,
      user: { select: { name: true } },
    },
  });
  const { t } = await getI18n();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("رزرو نوبت")}
        description={t("پزشک، تاریخ و ساعت مراجعه را انتخاب کنید")}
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
          <CardTitle className="text-lg">{t("فرم درخواست نوبت")}</CardTitle>
          <CardDescription>
            {t(
              "درخواست شما با وضعیت «در انتظار تایید» ثبت می‌شود و پزشک آن را می‌پذیرد."
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BookingForm
            defaultDoctorId={
              doctors.some((doctor) => doctor.id === requestedDoctorId)
                ? requestedDoctorId
                : undefined
            }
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
