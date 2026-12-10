import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getI18n } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";
import { BlogArchive } from "../../archive";

// Same rules as the first page: built per language, refreshed every five
// minutes. A number that is not a page renders the 404 page.
export const revalidate = 300;

type PageProps = {
  params: Promise<{ locale: string; page: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { t, locale } = await getI18n(params);
  const { page } = await params;

  return pageMetadata({
    title: t("مقالات سلامت"),
    description: t(
      "مقالات و راهنمای سلامت نوشته پزشکان: تغذیه، ورزش، سلامت روان و پیشگیری"
    ),
    path: `/blog/page/${page}`,
    locale,
  });
}

export default async function BlogArchivePage({ params }: PageProps) {
  const { page } = await params;
  const number = Number.parseInt(page, 10);
  if (!Number.isFinite(number) || number < 1) notFound();

  return <BlogArchive params={params} page={number} />;
}
