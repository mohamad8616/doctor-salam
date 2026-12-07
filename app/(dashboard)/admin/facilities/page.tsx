import { PageHeader } from "@/components/dashboard/PageHeader";
import { PhotoForm } from "@/components/dashboard/PhotoForm";
import { ViewOnSiteLink } from "@/components/dashboard/ViewOnSiteLink";
import { EntityPhoto } from "@/components/media/EntityPhoto";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { getFindCategoryByFacilityType } from "@/lib/find-categories";
import { facilityIcon } from "@/lib/facility-icons";
import { getI18n } from "@/lib/i18n/server";
import { updateFacilityImage } from "@/lib/photo-actions";
import { isBlobConfigured } from "@/lib/storage";
import { prisma } from "@/prisma/prisma";

export default async function AdminFacilitiesPage() {
  const { t } = await getI18n();
  const facilities = await prisma.facility.findMany({
    orderBy: [{ type: "asc" }, { name: "asc" }],
  });
  const configured = isBlobConfigured();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("مدیریت مراکز درمانی")}
        description={t("تصویر بیمارستان‌ها، کلینیک‌ها، داروخانه‌ها و آزمایشگاه‌ها")}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("تصاویر مراکز")}</CardTitle>
          <CardDescription>
            {t("مراکزی که تصویر ندارند با آیکون نوع مرکز نمایش داده می‌شوند.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {facilities.length > 0 ? (
            <ul className="divide-y">
              {facilities.map((facility) => {
                const section = getFindCategoryByFacilityType(facility.type);
                const Icon = facilityIcon(facility.type);
                return (
                  <li
                    key={facility.id}
                    className="flex flex-col gap-4 py-4 lg:flex-row lg:items-start lg:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <EntityPhoto
                        src={facility.image}
                        alt={facility.name}
                        icon={Icon}
                        className="h-14 w-14 rounded-xl"
                      />
                      <div className="space-y-1 text-sm">
                        <p className="font-medium">{facility.name}</p>
                        <p className="text-muted-foreground">
                          {section ? t(section.title) : facility.type} —{" "}
                          {facility.city}
                        </p>
                        <Badge variant="outline">
                          {facility.image ? t("دارای تصویر") : t("بدون تصویر")}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 lg:items-end">
                      <ViewOnSiteLink
                        href={
                          section
                            ? `/find/${section.slug}#${facility.slug}`
                            : "/find"
                        }
                        label={t("مشاهده در سایت")}
                      />
                      <PhotoForm
                        action={updateFacilityImage}
                        hidden={{ facilityId: facility.id }}
                        defaultImage={facility.image}
                        folderSlug="facilities"
                        configured={configured}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyList
              title={t("مرکز درمانی ثبت نشده است")}
              description={t("پس از افزودن مراکز، تصویر آن‌ها را از همین صفحه تنظیم کنید.")}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
