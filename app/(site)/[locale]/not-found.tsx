import { FileQuestion, Home, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("صفحه پیدا نشد") };
}

/**
 * Scenario 1: the address does not exist on the site at all.
 *
 * The language comes from the cookie, which the proxy keeps equal to the
 * language in the URL, because a 404 page is not given the route params.
 */
export default async function SiteNotFound() {
  const { t } = await getI18n();

  return (
    <StatusPage
      code={t("۴۰۴")}
      icon={FileQuestion}
      title={t("این صفحه وجود ندارد")}
      description={t(
        "آدرسی که باز کردید در سایت پیدا نشد. ممکن است نشانی اشتباه تایپ شده باشد یا این صفحه پاک شده باشد."
      )}
      hint={t(
        "می‌توانید به صفحه قبلی برگردید یا از منوی بالای سایت بخش مورد نظرتان را انتخاب کنید."
      )}
      actions={
        <>
          <BackButton />
          <Button asChild>
            <Link href="/">
              <Home className="me-2 h-4 w-4" aria-hidden="true" />
              {t("صفحه اصلی")}
            </Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/find">
              <Search className="me-2 h-4 w-4" aria-hidden="true" />
              {t("جستجوی پزشک")}
            </Link>
          </Button>
        </>
      }
    />
  );
}
