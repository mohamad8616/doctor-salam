import { BookOpen, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BlogCard } from "@/components/blog/BlogCard";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusPage } from "@/components/ui/status-page";
import { getBlogCategories, getPublishedPosts } from "@/lib/blog";
import { getI18n } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo";
import { specialtyIcon } from "@/lib/specialty-icons";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getI18n();
  return pageMetadata({
    title: t("مقالات سلامت"),
    description: t(
      "مقالات و راهنمای سلامت نوشته پزشکان: تغذیه، ورزش، سلامت روان و پیشگیری"
    ),
    path: "/blog",
    locale,
  });
}

// Twelve cards per page: the full list was 28 cards, and every card is another
// chunk of HTML and another link for the browser to handle.
const POSTS_PER_PAGE = 12;

// Public health blog: the categories the footer links to, then the published
// articles, newest first, one page at a time. All rows come from the database.
export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { t, locale } = await getI18n();
  const { page } = await searchParams;
  const [categories, allPosts] = await Promise.all([
    getBlogCategories(),
    getPublishedPosts(),
  ]);

  const totalPages = Math.max(1, Math.ceil(allPosts.length / POSTS_PER_PAGE));
  const requested = Number.parseInt(page ?? "1", 10);
  const currentPage = Math.min(
    Math.max(Number.isFinite(requested) ? requested : 1, 1),
    totalPages
  );
  const posts = allPosts.slice(
    (currentPage - 1) * POSTS_PER_PAGE,
    currentPage * POSTS_PER_PAGE
  );

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="space-y-3">
          <h1 className="text-3xl font-bold">{t("مقالات سلامت")}</h1>
          <p className="text-lg text-muted-foreground">
            {t("مقالات و راهنمای سلامت")}
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">{t("دسته‌بندی سلامت")}</h2>
          <div className="reveal grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((category) => {
              const Icon = specialtyIcon(category.icon);
              return (
                <Link
                  key={category.id}
                  href={`/blog/category/${category.slug}`}
                  className="group"
                >
                  <Card className="card-lift h-full transition-colors group-hover:bg-accent">
                    <CardHeader className="flex flex-row items-center gap-3 space-y-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 ease-out group-hover:scale-110">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <CardTitle className="text-sm font-medium">
                          {t(category.name)}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                          {t("{count} مقاله", {
                            count: category._count.posts,
                          })}
                        </p>
                      </div>
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">{t("تازه‌ترین مقالات")}</h2>
          {posts.length > 0 ? (
            <>
              <div className="reveal grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <BlogCard key={post.id} post={post} t={t} locale={locale} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label={t("مقالات سلامت")}
                  className="flex flex-wrap items-center justify-center gap-2 pt-4"
                >
                  {currentPage > 1 && (
                    <Link
                      href={`/blog?page=${currentPage - 1}`}
                      prefetch={false}
                      className="rounded-md border px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      {t("قبلی")}
                    </Link>
                  )}

                  {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                    (number) => (
                      <Link
                        key={number}
                        href={number === 1 ? "/blog" : `/blog?page=${number}`}
                        prefetch={false}
                        aria-current={number === currentPage ? "page" : undefined}
                        className={
                          number === currentPage
                            ? "rounded-md border border-primary bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
                            : "rounded-md border px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                        }
                      >
                        {number}
                      </Link>
                    )
                  )}

                  {currentPage < totalPages && (
                    <Link
                      href={`/blog?page=${currentPage + 1}`}
                      prefetch={false}
                      className="rounded-md border px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      {t("بعدی")}
                    </Link>
                  )}
                </nav>
              )}
            </>
          ) : (
            <StatusPage
              icon={BookOpen}
              title={t("هنوز مقاله‌ای منتشر نشده است.")}
              description={t(
                "به‌محض انتشار اولین مقاله توسط پزشکان، در همین صفحه نمایش داده می‌شود."
              )}
              actions={
                <Button asChild>
                  <Link href="/find">
                    <Search className="me-2 h-4 w-4" aria-hidden="true" />
                    {t("جستجو و رزرو نوبت")}
                  </Link>
                </Button>
              }
            />
          )}
        </section>
      </div>
    </div>
  );
}
