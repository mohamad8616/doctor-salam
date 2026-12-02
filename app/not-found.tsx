import { FileQuestion, Home, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";

export const metadata: Metadata = {
  title: "صفحه پیدا نشد",
};

// Scenario 1: the address does not exist on the site at all.
export default function RootNotFound() {
  return (
    <StatusPage
      code="۴۰۴"
      icon={FileQuestion}
      title="این صفحه وجود ندارد"
      description="آدرسی که باز کردید در سایت پیدا نشد. ممکن است نشانی اشتباه تایپ شده باشد یا این صفحه پاک شده باشد."
      hint="می‌توانید به صفحه قبلی برگردید یا از منوی بالای سایت بخش مورد نظرتان را انتخاب کنید."
      actions={
        <>
          <BackButton />
          <Button asChild>
            <Link href="/">
              <Home className="ms-2 h-4 w-4" aria-hidden="true" />
              صفحه اصلی
            </Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/find">
              <Search className="ms-2 h-4 w-4" aria-hidden="true" />
              جستجوی پزشک
            </Link>
          </Button>
        </>
      }
    />
  );
}
