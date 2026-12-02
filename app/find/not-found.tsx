import { FolderSearch, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { findCategories } from "@/lib/find-categories";

export const metadata: Metadata = {
  title: "دسته‌بندی پیدا نشد",
};

// Scenario 5: an unknown category in the search area.
export default function FindNotFound() {
  return (
    <StatusPage
      code="۴۰۴"
      icon={FolderSearch}
      title="این دسته‌بندی وجود ندارد"
      description="دسته‌ای که انتخاب کردید در بخش جستجو نیست. یکی از دسته‌های زیر را انتخاب کنید."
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
    >
      <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
        {findCategories.map((category) => (
          <Link
            key={category.slug}
            href={`/find/${category.slug}`}
            className="rounded-lg border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            {category.title}
          </Link>
        ))}
      </div>
    </StatusPage>
  );
}
