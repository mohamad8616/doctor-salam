import { BookingWizard } from "@/components/patient/BookingWizard";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/actions";
import { loadDoctorAvailability } from "@/lib/booking-actions";
import { addDays, dayKey, startOfWeek } from "@/lib/booking-slots";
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
  const [doctors, session, { t }] = await Promise.all([
    prisma.doctorProfile.findMany({
      orderBy: { user: { name: "asc" } },
      select: {
        id: true,
        specialty: true,
        user: { select: { name: true } },
        facilities: {
          orderBy: { facility: { name: "asc" } },
          take: 1,
          select: { facility: { select: { city: true } } },
        },
      },
    }),
    getSession(),
    getI18n(),
  ]);

  const selectedDoctorId =
    doctors.find((doctor) => doctor.id === requestedDoctorId)?.id ??
    doctors[0]?.id;

  // The wizard opens on the current week, so hand it the first week's busy
  // slots with the page and let it fetch only when the patient changes week or
  // doctor.
  const now = new Date();
  const weekStart = startOfWeek(now);
  const initialBooked = selectedDoctorId
    ? (
        await loadDoctorAvailability({
          doctorId: selectedDoctorId,
          from: weekStart.toISOString(),
          to: addDays(weekStart, 7).toISOString(),
        })
      ).booked
    : [];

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

      <BookingWizard
        patientName={session?.session?.user.name ?? ""}
        nowIso={now.toISOString()}
        initialWeekKey={dayKey(weekStart)}
        initialBooked={initialBooked}
        defaultDoctorId={selectedDoctorId}
        doctors={doctors.map((doctor) => ({
          id: doctor.id,
          name: doctor.user.name,
          specialty: doctor.specialty,
          city: doctor.facilities[0]?.facility.city ?? null,
        }))}
      />
    </div>
  );
}
