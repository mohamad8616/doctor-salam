import { Stethoscope } from "lucide-react";
import Link from "next/link";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { getI18n } from "@/lib/i18n/server";

export async function NoDoctorProfile() {
  const { t } = await getI18n();

  return (
    <StatusPage
      code={t("۴۰۳")}
      icon={Stethoscope}
      title={t("پروفایل پزشکی پیدا نشد")}
      description={t(
        "حساب شما نقش پزشک دارد اما اطلاعات تخصصی آن کامل نشده است. مدیر سیستم باید پروفایل پزشکی شما را تکمیل کند."
      )}
      hint={t("بعد از تکمیل پروفایل، این بخش‌ها فعال می‌شوند.")}
      actions={
        <>
          <Button asChild>
            <Link href="/doctor/profile">{t("مشاهده پروفایل")}</Link>
          </Button>
          <BackButton />
        </>
      }
    />
  );
}
