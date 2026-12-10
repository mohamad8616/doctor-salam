import { Compass } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { getSession } from "@/lib/actions";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("صفحه پیدا نشد") };
}

// Scenario 3: an unknown page inside the dashboard area.
export default async function DashboardNotFound() {
  const session = await getSession();
  const { t } = await getI18n();
  const ownDashboard = session?.role
    ? `/${String(session.role).toLowerCase()}/dashboard`
    : "/login";

  return (
    <StatusPage
      code={t("۴۰۴")}
      icon={Compass}
      title={t("این صفحه در داشبورد وجود ندارد")}
      description={t(
        "نشانی که باز کردید بخشی از پنل کاربری نیست. ممکن است لینک قدیمی باشد یا این بخش حذف شده باشد."
      )}
      hint={t("از منوی کنار صفحه می‌توانید بخش‌های موجود داشبورد را ببینید.")}
      actions={
        <>
          <Button asChild>
            <Link href={ownDashboard}>{t("بازگشت به داشبورد من")}</Link>
          </Button>
          <BackButton />
        </>
      }
    />
  );
}
