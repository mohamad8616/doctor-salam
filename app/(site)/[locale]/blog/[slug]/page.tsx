import { ArrowRight, BookOpen, Clock } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryIcon } from "@/components/category-icon";
import { CommentSection } from "@/components/comments/CommentSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { JsonLd } from "@/components/seo/json-ld";
import { getPublishedPostBySlug } from "@/lib/blog";
import { formatDate } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { absoluteUrl, pageMetadata, SITE_NAME } from "@/lib/seo";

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
  const post = await getPublishedPostBySlug(slug);
  const { t, locale } = await getI18n(params);

  if (!post) {
    return pageMetadata({
      title: t("مقاله پیدا نشد"),
      description: t("این مقاله وجود ندارد یا منتشر نشده است."),
      path: `/blog/${slug}`,
      locale,
      noIndex: true,
    });
  }

  return pageMetadata({
    title: post.title,
    description: post.excerpt ?? t("مقالات و راهنمای سلامت"),
    path: `/blog/${slug}`,
    locale,
    type: "article",
    publishedTime: post.createdAt.toISOString(),
    modifiedTime: post.updatedAt.toISOString(),
  });
}

// A single published article. Blocks are separated by blank lines; a block that
// starts with "## " renders as a section heading.
export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const { t, locale } = await getI18n(params);
  const post = await getPublishedPostBySlug(slug);

  if (!post) notFound();

  const blocks = post.content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="container mx-auto px-4 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.excerpt ?? undefined,
          image: post.coverImage ? [post.coverImage] : undefined,
          datePublished: post.createdAt.toISOString(),
          dateModified: post.updatedAt.toISOString(),
          inLanguage: locale,
          mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
          author: post.doctor
            ? { "@type": "Person", name: post.doctor.user.name }
            : { "@type": "Organization", name: SITE_NAME },
          publisher: {
            "@type": "Organization",
            name: SITE_NAME,
            logo: {
              "@type": "ImageObject",
              url: absoluteUrl("/logo.png"),
            },
          },
        }}
      />
      <article className="mx-auto max-w-3xl space-y-8">
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="ghost" size="sm">
            <Link href="/blog">
              <ArrowRight className="me-2 h-4 w-4 rtl:rotate-0 ltr:rotate-180" aria-hidden="true" />
              {t("بازگشت به مقالات")}
            </Link>
          </Button>
          {post.category && (
            <Button asChild variant="outline" size="sm">
              <Link href={`/blog/category/${post.category.slug}`}>
                <CategoryIcon name={post.category.icon} className="me-2 h-4 w-4" />
                {t(post.category.name)}
              </Link>
            </Button>
          )}
        </div>

        <header className="space-y-4">
          <Badge variant="secondary">{t("مقالات سلامت")}</Badge>
          <h1 className="text-3xl font-bold leading-tight md:text-4xl">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span>{post.doctor?.user.name}</span>
            {post.doctor?.specialty && <span>{post.doctor.specialty}</span>}
            <time dateTime={post.createdAt.toISOString()}>
              {formatDate(post.createdAt, locale)}
            </time>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" aria-hidden="true" />
              {t("{count} دقیقه مطالعه", { count: post.readingMinutes })}
            </span>
          </div>
        </header>

        {post.coverImage && (
          <div className="relative aspect-video overflow-hidden rounded-xl border bg-muted">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
        )}

        {post.excerpt && (
          <p className="border-s-4 border-primary/40 ps-4 text-lg leading-8 text-muted-foreground">
            {post.excerpt}
          </p>
        )}

        <div className="space-y-5 text-base leading-8">
          {blocks.map((block, index) =>
            block.startsWith("## ") ? (
              <h2 key={index} className="pt-2 text-xl font-semibold">
                {block.slice(3)}
              </h2>
            ) : (
              <p key={index}>{block}</p>
            )
          )}
        </div>

        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-medium">{post.doctor?.user.name}</p>
                <p className="text-sm text-muted-foreground">
                  {post.doctor?.specialty}
                </p>
              </div>
            </div>
            <Button asChild variant="outline">
              <Link href={`/patient/book?doctor=${post.doctorId}`}>
                {t("رزرو نوبت")}
              </Link>
            </Button>
          </CardContent>
        </Card>

        <CommentSection
          target={{ blogId: post.id }}
          path={`/blog/${post.slug}`}
        />

        <Button asChild variant="ghost">
          <Link href="/blog">{t("همه مقالات")}</Link>
        </Button>
      </article>
    </div>
  );
}
