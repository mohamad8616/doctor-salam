import { Search, SearchX } from "lucide-react";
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

/** The address was inside the search area, but that section does not exist. */
export default async function FindNotFound() {
  const { t } = await getI18n();

  return (
    <StatusPage
      code={t("۴۰۴")}
      icon={SearchX}
      title={t("این بخش از جستجو وجود ندارد")}
      description={t(
        "به نظر می‌رسد آدرس این بخش اشتباه است. از صفحه جستجو دسته‌بندی مورد نظر خود را انتخاب کنید."
      )}
      actions={
        <>
          <Button asChild>
            <Link href="/find">
              <Search className="me-2 h-4 w-4" aria-hidden="true" />
              {t("بازگشت به جستجو")}
            </Link>
          </Button>
          <BackButton fallbackHref="/find" />
        </>
      }
    />
  );
}
