import { Stethoscope } from "lucide-react";
import Link from "next/link";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";

export function NoDoctorProfile() {
  return (
    <StatusPage
      code="۴۰۳"
      icon={Stethoscope}
      title="پروفایل پزشکی پیدا نشد"
      description="حساب شما نقش پزشک دارد اما اطلاعات تخصصی آن کامل نشده است. مدیر سیستم باید پروفایل پزشکی شما را تکمیل کند."
      hint="بعد از تکمیل پروفایل، این بخش‌ها فعال می‌شوند."
      actions={
        <>
          <Button asChild>
            <Link href="/doctor/profile">مشاهده پروفایل</Link>
          </Button>
          <BackButton />
        </>
      }
    />
  );
}
