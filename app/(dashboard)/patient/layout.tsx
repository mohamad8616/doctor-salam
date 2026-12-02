import { HeartPulse } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { getSession } from "@/lib/actions";

// Scenario 7: a signed-in user opens an area that belongs to another role.
export default async function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) redirect("/login?reason=login-required");

  if (session.role !== "PATIENT") {
    return (
      <StatusPage
        code="۴۰۳"
        icon={HeartPulse}
        title="این بخش مخصوص بیماران است"
        description="صفحه‌های این بخش فقط برای حساب‌های بیمار در دسترس است. برای ادامه، به داشبورد خودتان برگردید."
        hint="اگر می‌خواهید با حساب بیمار وارد شوید، ابتدا از حساب فعلی خارج شوید."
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
