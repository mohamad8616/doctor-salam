import { Newspaper, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BlogRowActions } from "@/components/dashboard/BlogRowActions";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { SortSelect } from "@/components/dashboard/SortSelect";
import { ViewOnSiteLink } from "@/components/dashboard/ViewOnSiteLink";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BLOG_SORT_LABELS,
  blogOrderBy,
  parseBlogSort,
  parseBlogStatus,
} from "@/lib/blog-sort";
import { formatDate } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { prisma } from "@/prisma/prisma";

type PageProps = {
  searchParams: Promise<{ sort?: string; status?: string }>;
};

export default async function AdminBlogPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const sort = parseBlogSort(params.sort);
  const status = parseBlogStatus(params.status);
  const { t, locale } = await getI18n();

  const where =
    status === "published"
      ? { published: true }
      : status === "draft"
      ? { published: false }
      : {};

  const [posts, total, published, drafts] = await Promise.all([
    prisma.blog.findMany({
      where,
      orderBy: blogOrderBy(sort),
      include: {
        category: { select: { name: true } },
        doctor: { select: { user: { select: { name: true } } } },
      },
    }),
    prisma.blog.count(),
    prisma.blog.count({ where: { published: true } }),
    prisma.blog.count({ where: { published: false } }),
  ]);

  const statusFilters = [
    { key: "all", label: t("همه"), count: total },
    { key: "published", label: t("منتشر شده"), count: published },
    { key: "draft", label: t("پیش‌نویس"), count: drafts },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("مدیریت بلاگ")}
        description={t("ساخت، ویرایش و انتشار مقالات سلامت")}
        actions={
          <Button asChild>
            <Link href="/admin/blog/new">
              <Plus className="me-2 h-4 w-4" aria-hidden="true" />
              {t("مقاله جدید")}
            </Link>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {statusFilters.map((filter) => (
            <Button
              key={filter.key}
              asChild
              variant={status === filter.key ? "default" : "outline"}
              size="sm"
            >
              <Link href={`/admin/blog?status=${filter.key}&sort=${sort}`}>
                {filter.label} ({filter.count})
              </Link>
            </Button>
          ))}
        </div>

        <SortSelect
          value={sort}
          params={{ status }}
          options={Object.entries(BLOG_SORT_LABELS).map(([value, label]) => ({
            value,
            label,
          }))}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("مقالات")}</CardTitle>
          <CardDescription>
            {t("{count} مقاله در این فهرست", { count: posts.length })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {posts.length > 0 ? (
            <ul className="divide-y">
              {posts.map((post) => (
                <li
                  key={post.id}
                  className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
                      {post.coverImage ? (
                        <Image
                          src={post.coverImage}
                          alt=""
                          fill
                          unoptimized
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <Newspaper className="h-5 w-5" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <div className="space-y-1 text-sm">
                      <Link
                        href={`/admin/blog/${post.id}/edit`}
                        className="font-medium hover:text-primary"
                      >
                        {post.title}
                      </Link>
                      <p className="text-xs text-muted-foreground" dir="ltr">
                        /blog/{post.slug}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {post.category?.name ?? t("بدون دسته")} —{" "}
                        {post.doctor.user.name} —{" "}
                        {formatDate(post.createdAt, locale)} —{" "}
                        {t("{count} دقیقه", { count: post.readingMinutes })}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Badge variant={post.published ? "default" : "outline"}>
                      {post.published ? t("منتشر شده") : t("پیش‌نویس")}
                    </Badge>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/admin/blog/${post.id}/edit`}>
                        {t("ویرایش")}
                      </Link>
                    </Button>
                    {post.published && (
                      <ViewOnSiteLink
                        href={`/blog/${post.slug}`}
                        label={t("مشاهده در سایت")}
                      />
                    )}
                    <BlogRowActions
                      id={post.id}
                      title={post.title}
                      published={post.published}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyList
              title={t("مقاله‌ای در این فهرست نیست")}
              description={t("اولین مقاله را بسازید یا فیلتر وضعیت را تغییر دهید.")}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
