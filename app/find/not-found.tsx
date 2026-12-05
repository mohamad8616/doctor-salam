import { FolderSearch, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { findCategories } from "@/lib/find-categories";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("دسته‌بندی پیدا نشد") };
}

// Scenario 5: an unknown category in the search area.
export default async function FindNotFound() {
  const { t } = await getI18n();

  return (
    <StatusPage
      code={t("۴۰۴")}
      icon={FolderSearch}
      title={t("این دسته‌بندی وجود ندارد")}
      description={t(
        "دسته‌ای که انتخاب کردید در بخش جستجو نیست. یکی از دسته‌های زیر را انتخاب کنید."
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
    >
      <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
        {findCategories.map((category) => (
          <Link
            key={category.slug}
            href={`/find/${category.slug}`}
            className="rounded-lg border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            {t(category.title)}
          </Link>
        ))}
      </div>
    </StatusPage>
  );
}
