import { BookOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogCard } from "@/components/blog/BlogCard";
import { CategoryIcon } from "@/components/category-icon";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import {
  getBlogCategoryBySlug,
  getPublishedPosts,
} from "@/lib/blog";
import { getI18n } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";

// One page per language, built ahead of time and refreshed on a timer, so a
// visitor never waits for the database.
export const revalidate = 300;

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { t, locale } = await getI18n(params);
  const category = await getBlogCategoryBySlug(slug);

  if (!category) {
    return pageMetadata({
      title: t("دسته‌بندی پیدا نشد"),
      description: t("این دسته‌بندی مقالات وجود ندارد."),
      path: `/blog/category/${slug}`,
      locale,
      noIndex: true,
    });
  }

  return pageMetadata({
    title: t(category.name),
    description: category.description ?? t("مقالات و راهنمای سلامت"),
    path: `/blog/category/${slug}`,
    locale,
  });
}

// One health category: every published article filed under it.
export default async function BlogCategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const { t, locale } = await getI18n(params);
  const category = await getBlogCategoryBySlug(slug);

  if (!category) notFound();

  const posts = await getPublishedPosts(category.id);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="space-y-3">
          <BackButton fallbackHref="/blog" />
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CategoryIcon name={category.icon} className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{t(category.name)}</h1>
              <p className="text-sm text-muted-foreground">
                {t("{count} مقاله", { count: posts.length })}
              </p>
            </div>
          </div>
          {category.description && (
            <p className="text-lg text-muted-foreground">
              {t(category.description)}
            </p>
          )}
        </div>

        {posts.length > 0 ? (
          <div className="reveal grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <BlogCard key={post.id} post={post} t={t} locale={locale} />
            ))}
          </div>
        ) : (
          <StatusPage
            icon={BookOpen}
            title={t("هنوز مقاله‌ای در این دسته منتشر نشده است.")}
            description={t(
              "به‌زودی مقالات این دسته اضافه می‌شوند. تا آن زمان می‌توانید سایر مقالات سلامت را بخوانید."
            )}
            actions={
              <Button asChild>
                <Link href="/blog">{t("همه مقالات")}</Link>
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}
