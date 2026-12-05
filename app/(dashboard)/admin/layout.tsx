import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { getSession } from "@/lib/actions";
import { getI18n } from "@/lib/i18n/server";

// Scenario 7: a signed-in user opens an area that belongs to another role.
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  const { t } = await getI18n();

  if (!session) redirect("/login?reason=login-required");

  if (session.role !== "ADMIN") {
    return (
      <StatusPage
        code={t("۴۰۳")}
        icon={ShieldAlert}
        title={t("این بخش مخصوص مدیران سیستم است")}
        description={t(
          "حسابی که با آن وارد شده‌اید دسترسی مدیریت ندارد. برای ادامه، به داشبورد خودتان برگردید."
        )}
        hint={t("اگر فکر می‌کنید این محدودیت اشتباه است، با پشتیبانی تماس بگیرید.")}
        actions={
          <>
            <Button asChild>
              <Link href={`/${String(session.role).toLowerCase()}/dashboard`}>
                {t("بازگشت به داشبورد من")}
              </Link>
            </Button>
            <BackButton />
          </>
        }
      />
    );
  }

  return <>{children}</>;
}
