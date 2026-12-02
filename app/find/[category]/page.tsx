import { Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { getFindCategory } from "@/lib/find-categories";

type PageProps = {
  params: Promise<{ category: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { category } = await params;
  const found = getFindCategory(category);
  return { title: found ? found.title : "دسته‌بندی پیدا نشد" };
}

// Scenario 6 (known category, nothing registered yet) and 5 (unknown slug →
// the find/not-found.tsx message).
export default async function FindCategoryPage({ params }: PageProps) {
  const { category } = await params;
  const found = getFindCategory(category);

  if (!found) {
    notFound();
  }

  const Icon = found.icon;

  return (
    <StatusPage
      icon={Icon}
      title={`${found.title}: هنوز موردی ثبت نشده است`}
      description={`در حال حاضر هیچ ${found.title} در سیستم ثبت نشده. به‌محض اضافه شدن، در همین صفحه قابل مشاهده و جستجو خواهد بود.`}
      hint="برای دیدن بقیه دسته‌بندی‌ها به صفحه جستجو برگردید."
      actions={
        <>
          <Button asChild>
            <Link href="/find">
              <Search className="ms-2 h-4 w-4" aria-hidden="true" />
              بازگشت به جستجو
            </Link>
          </Button>
          <BackButton fallbackHref="/find" />
        </>
      }
    />
  );
}
