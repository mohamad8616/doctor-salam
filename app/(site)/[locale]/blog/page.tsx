import type { Metadata } from "next";
import { getI18n, type LocaleParams } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";
import { BlogArchive } from "./archive";

// Built once per language and refreshed every five minutes, so a new article
// appears without a visitor waiting for a database round trip.
export const dynamic = "force-static";
export const revalidate = 300;

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { t, locale } = await getI18n(params);
  return pageMetadata({
    title: t("مقالات سلامت"),
    description: t(
      "مقالات و راهنمای سلامت نوشته پزشکان: تغذیه، ورزش، سلامت روان و پیشگیری"
    ),
    path: "/blog",
    locale,
  });
}

export default function BlogPage({ params }: LocaleParams) {
  return <BlogArchive params={params} page={1} />;
}
