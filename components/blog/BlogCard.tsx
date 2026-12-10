import { Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CategoryIcon } from "@/components/category-icon";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { BlogPostCard } from "@/lib/blog";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { Translate } from "@/lib/i18n/translate";

/** One article preview, shared by /blog and a category page. */
export const BlogCard = ({
  post,
  t,
  locale,
}: {
  post: BlogPostCard;
  t: Translate;
  locale: Locale;
}) => {
  const categoryHref = post.category
    ? `/blog/category/${post.category.slug}`
    : "/blog";

  return (
    <Card className="card-lift flex flex-col overflow-hidden">
      {post.coverImage && (
        <div className="relative aspect-video bg-muted">
          <Image
            src={post.coverImage}
            alt=""
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 360px"
            className="object-cover"
          />
        </div>
      )}
      <CardHeader className="flex-1 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <CategoryIcon name={post.category?.icon} className="h-5 w-5" />
          </div>
          {post.category && (
            <Badge variant="secondary" className="shrink-0">
              <Link href={categoryHref} prefetch={false}>
                {t(post.category.name)}
              </Link>
            </Badge>
          )}
        </div>

        <CardTitle className="text-lg leading-7">
          <Link
            href={`/blog/${post.slug}`}
            prefetch={false}
            className="hover:text-primary"
          >
            {post.title}
          </Link>
        </CardTitle>

        {post.excerpt && (
          <CardDescription className="line-clamp-3 leading-6">
            {post.excerpt}
          </CardDescription>
        )}
      </CardHeader>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t px-6 py-3 text-xs text-muted-foreground">
        <span>{post.doctor?.user.name}</span>
        <span className="flex items-center gap-3">
          <time dateTime={post.createdAt.toISOString()}>
            {formatDate(post.createdAt, locale)}
          </time>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {t("{count} دقیقه مطالعه", { count: post.readingMinutes })}
          </span>
        </span>
      </div>
    </Card>
  );
};
