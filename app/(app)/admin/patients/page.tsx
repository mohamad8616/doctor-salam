import { EmptyList } from "@/components/dashboard/EmptyList";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { PhotoForm } from "@/components/dashboard/PhotoForm";
import { EntityPhoto } from "@/components/media/EntityPhoto";
import { PromotePatientForm } from "@/components/dashboard/PromotePatientForm";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { updateUserImage } from "@/lib/photo-actions";
import { isBlobConfigured } from "@/lib/storage";
import { prisma } from "@/prisma/prisma";
import { Home, User } from "lucide-react";
import Link from "next/link";

export default async function AdminPatientsPage() {
  const [patients, categories] = await Promise.all([
    prisma.user.findMany({
      where: { role: "PATIENT" },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        createdAt: true,
        _count: { select: { appointments: true } },
      },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const { t, locale } = await getI18n();
  const configured = isBlobConfigured();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("مدیریت بیماران")}
        description={t("مشاهده بیماران و ارتقای آن‌ها به پزشک")}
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
          <CardTitle className="text-lg">{t("لیست بیماران")}</CardTitle>
          <CardDescription>
            {t(
              "برای ارتقا، دسته‌بندی تخصص را انتخاب کنید؛ حساب کاربری بیمار به پزشک تغییر می‌کند."
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {patients.length > 0 ? (
            <ul className="divide-y">
              {patients.map((patient) => (
                <li
                  key={patient.id}
                  className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <EntityPhoto
                      src={patient.image}
                      alt={patient.name}
                      icon={User}
                      className="mt-0.5 h-12 w-12"
                    />
                    <div className="space-y-1 text-sm">
                      <p className="font-medium">{patient.name}</p>
                      <p className="text-muted-foreground" dir="ltr">
                        {patient.email}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t("{count} نوبت — عضویت از {date}", {
                          count: patient._count.appointments,
                          date: formatDate(patient.createdAt, locale),
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3 lg:items-end">
                    <PhotoForm
                      action={updateUserImage}
                      hidden={{ userId: patient.id }}
                      defaultImage={patient.image}
                      folderSlug="avatars"
                      configured={configured}
                    />
                    <PromotePatientForm userId={patient.id} categories={categories} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyList
              title={t("بیماری در سیستم نیست")}
              description={t(
                "با ثبت‌نام کاربران جدید، بیماران در این بخش نمایش داده می‌شوند."
              )}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
