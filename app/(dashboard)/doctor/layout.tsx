import { Stethoscope } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { getSession } from "@/lib/actions";

// Scenario 7: a signed-in user opens an area that belongs to another role.
export default async function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) redirect("/login?reason=login-required");

  if (session.role !== "DOCTOR") {
    return (
      <StatusPage
        code="۴۰۳"
        icon={Stethoscope}
        title="این بخش مخصوص پزشکان است"
        description="صفحه‌های این بخش فقط برای حساب‌های پزشک در دسترس است. برای ادامه، به داشبورد خودتان برگردید."
        hint="برای دریافت دسترسی پزشک، با مدیر سیستم تماس بگیرید."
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
