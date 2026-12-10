import { ImageIcon, Newspaper, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { EmptyList } from "@/components/dashboard/EmptyList";
import { MagazinePostDialog } from "@/components/dashboard/MagazinePostDialog";
import { PageHeader } from "@/components/dashboard/PageHeader";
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
import { formatDate } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { isBlobConfigured } from "@/lib/storage";
import { prisma } from "@/prisma/prisma";

/**
 * Curation screen for the home page magazine row: every published article,
 * whether it appears there, its order and its cover photo.
 */
export default async function AdminMagazinePage() {
  const { t, locale } = await getI18n();

  const [posts, library] = await Promise.all([
    prisma.blog.findMany({
      where: { published: true },
      orderBy: [
        { showOnHome: "desc" },
        { homeOrder: "asc" },
        { createdAt: "desc" },
      ],
      select: {
        id: true,
        title: true,
        slug: true,
        coverImage: true,
        showOnHome: true,
        homeOrder: true,
        createdAt: true,
        category: { select: { name: true } },
      },
    }),
    prisma.mediaFile.findMany({
      orderBy: { createdAt: "desc" },
      take: 24,
      select: { id: true, url: true, name: true },
    }),
  ]);

  const featured = posts.filter((post) => post.showOnHome).length;
  const configured = isBlobConfigured();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("مجله صفحه اصلی")}
        description={t(
          "مقاله‌های بخش مجله را انتخاب کنید و برای هر کدام تصویر بگذارید."
        )}
        actions={
          <Button asChild>
            <Link href="/admin/blog/new">
              <Plus className="me-2 h-4 w-4" aria-hidden="true" />
              {t("مقاله جدید")}
            </Link>
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("مقاله‌های مجله")}</CardTitle>
          <CardDescription>
            {t("{count} مقاله در بخش مجله", { count: featured })}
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
                    <div className="relative flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
                      {post.coverImage ? (
                        <Image
                          src={post.coverImage}
                          alt=""
                          fill
                          unoptimized
                          sizes="96px"
                          className="object-cover"
                        />
                      ) : (
                        <ImageIcon
                          className="h-5 w-5 text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="space-y-1 text-sm">
                      <Link
                        href={`/admin/blog/${post.id}/edit`}
                        className="font-medium hover:text-primary"
                      >
                        {post.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {post.category?.name ?? t("بدون دسته")} —{" "}
                        {formatDate(post.createdAt, locale)} —{" "}
                        {t("ترتیب {order}", { order: post.homeOrder })}
                      </p>
                      {!post.coverImage && (
                        <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                          {t("بدون تصویر؛ کارت با آیکون دسته‌بندی نشان داده می‌شود.")}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Badge variant={post.showOnHome ? "default" : "outline"}>
                      {post.showOnHome
                        ? t("روی صفحه اصلی")
                        : t("مخفی در صفحه اصلی")}
                    </Badge>
                    <MagazinePostDialog
                      post={{
                        id: post.id,
                        title: post.title,
                        coverImage: post.coverImage,
                        showOnHome: post.showOnHome,
                        homeOrder: post.homeOrder,
                      }}
                      library={library}
                      configured={configured}
                    />
                    <ViewOnSiteLink
                      href={`/blog/${post.slug}`}
                      label={t("مشاهده در سایت")}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyList
              title={t("هنوز مقاله‌ای منتشر نشده است.")}
              description={t(
                "به‌محض انتشار اولین مقاله، در همین صفحه برای بخش مجله قابل انتخاب می‌شود."
              )}
            />
          )}
        </CardContent>
      </Card>

      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Newspaper className="h-4 w-4" aria-hidden="true" />
        {t(
          "هشت مقاله اول به ترتیب نمایش در بخش مجله صفحه اصلی دیده می‌شوند."
        )}
      </p>
    </div>
  );
}
