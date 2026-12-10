import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getI18n } from "@/lib/i18n/server";

export default async function DoctorProfilePage() {
  const { t } = await getI18n();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t("پروفایل پزشک")}</h1>
        <p className="text-muted-foreground">{t("مدیریت اطلاعات پروفایل")}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("اطلاعات پروفایل")}</CardTitle>
          <CardDescription>
            {t("ویرایش اطلاعات پروفایل پزشک")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {t("فرم ویرایش پروفایل")}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
