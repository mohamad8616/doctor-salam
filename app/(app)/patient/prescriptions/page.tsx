import { EmptyList } from "@/components/dashboard/EmptyList";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSession } from "@/lib/actions";
import { formatDateTime } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { prisma } from "@/prisma/prisma";
import { Home } from "lucide-react";
import Link from "next/link";

export default async function PatientPrescriptionsPage() {
  const session = await getSession();
  const userId = session?.session.user.id;
  const { t, locale } = await getI18n();
  if (!userId) return null;

  const prescriptions = await prisma.prescription.findMany({
    where: { patientId: userId },
    orderBy: { issuedAt: "desc" },
    include: {
      doctor: { include: { user: { select: { name: true } } } },
      appointment: { select: { scheduledAt: true } },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("نسخه‌های من")}
        description={t("نسخه‌هایی که پزشکان برای شما ثبت کرده‌اند")}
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
          <CardTitle className="text-lg">{t("لیست نسخه‌ها")}</CardTitle>
          <CardDescription>
            {t("برای دیدن جزئیات هر نسخه، متن آن را بخوانید.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {prescriptions.length > 0 ? (
            <ul className="space-y-4">
              {prescriptions.map((prescription) => (
                <li key={prescription.id} className="rounded-md border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">
                      {prescription.diagnosis ?? t("نسخه پزشکی")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(prescription.issuedAt, locale)}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("پزشک:")} {prescription.doctor.user.name} (
                    {prescription.doctor.specialty})
                  </p>
                  <p className="mt-3 whitespace-pre-line text-sm">
                    {prescription.notes}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyList
              title={t("هنوز نسخه‌ای ثبت نشده است")}
              description={t(
                "بعد از ویزیت و تایید پزشک، نسخه شما در این بخش نمایش داده می‌شود."
              )}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
