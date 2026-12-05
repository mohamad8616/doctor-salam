import { Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { getFindCategory } from "@/lib/find-categories";
import { getI18n } from "@/lib/i18n/server";

type PageProps = {
  params: Promise<{ category: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { category } = await params;
  const { t } = await getI18n();
  const found = getFindCategory(category);
  return { title: found ? t(found.title) : t("دسته‌بندی پیدا نشد") };
}

// Scenario 6 (known category, nothing registered yet) and 5 (unknown slug →
// the find/not-found.tsx message).
export default async function FindCategoryPage({ params }: PageProps) {
  const { category } = await params;
  const { t } = await getI18n();
  const found = getFindCategory(category);

  if (!found) {
    notFound();
  }

  const Icon = found.icon;
  const title = t(found.title);

  return (
    <StatusPage
      icon={Icon}
      title={t("{category}: هنوز موردی ثبت نشده است", { category: title })}
      description={t(
        "در حال حاضر هیچ {category} در سیستم ثبت نشده. به‌محض اضافه شدن، در همین صفحه قابل مشاهده و جستجو خواهد بود.",
        { category: title }
      )}
      hint={t("برای دیدن بقیه دسته‌بندی‌ها به صفحه جستجو برگردید.")}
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
