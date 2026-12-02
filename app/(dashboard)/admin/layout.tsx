import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { getSession } from "@/lib/actions";

// Scenario 7: a signed-in user opens an area that belongs to another role.
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) redirect("/login?reason=login-required");

  if (session.role !== "ADMIN") {
    return (
      <StatusPage
        code="۴۰۳"
        icon={ShieldAlert}
        title="این بخش مخصوص مدیران سیستم است"
        description="حسابی که با آن وارد شده‌اید دسترسی مدیریت ندارد. برای ادامه، به داشبورد خودتان برگردید."
        hint="اگر فکر می‌کنید این محدودیت اشتباه است، با پشتیبانی تماس بگیرید."
        actions={
          <>
            <Button asChild>
              <Link href={`/${String(session.role).toLowerCase()}/dashboard`}>
                بازگشت به داشبورد من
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
