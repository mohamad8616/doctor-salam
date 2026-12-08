"use client";

import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CategoryIcon } from "@/components/category-icon";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { HomeBlogPost } from "@/lib/blog";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Ignore scroll offsets smaller than this when counting pages. */
const SNAP_SLOP = 4;

/** One card moves forward every five seconds, looping forever. */
const AUTOPLAY_MS = 5000;

/**
 * «مجله سلامت آنلاین» — the articles the admin picked for the home page, as a
 * scroll-snap row of cover cards with page dots. One card advances every five
 * seconds and the row wraps around at the end, so it keeps moving for as long
 * as the page is open (paused only while the tab is in the background).
 *
 * The row shows four cards on wide screens, two on tablets and one on phones;
 * the dots are derived from the measured layout so they stay correct at every
 * width, and clicking one jumps a whole page.
 */
export const BlogShowcase = ({ posts }: { posts: HomeBlogPost[] }) => {
  const { t, locale } = useI18n();
  const trackRef = useRef<HTMLUListElement>(null);
  const [pages, setPages] = useState(1);
  const [active, setActive] = useState(0);

  /** Card width, gap, viewport width and the furthest scroll offset. */
  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) {
      return { pageWidth: 0, step: 0, max: 0, total: 1, offset: 0, rtl: false };
    }
    const pageWidth = track.clientWidth;
    const first = track.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(track).columnGap || "0") || 0;
    const step = (first?.getBoundingClientRect().width ?? pageWidth) + gap;
    const card = step > 0 ? step : pageWidth;
    const perView = Math.max(1, Math.round((pageWidth + gap) / Math.max(card, 1)));
    const max = Math.max(track.scrollWidth - pageWidth, 0);
    return {
      pageWidth,
      step: card,
      max,
      total: max <= SNAP_SLOP ? 1 : Math.max(1, Math.ceil(posts.length / perView)),
      offset: Math.abs(track.scrollLeft),
      rtl: getComputedStyle(track).direction === "rtl",
    };
  }, [posts.length]);

  /** Scroll to an offset (clamped to the end), mirrored for RTL tracks. */
  const scrollTo = useCallback(
    (value: number) => {
      const track = trackRef.current;
      if (!track) return;
      const { max, rtl } = measure();
      const target = Math.min(Math.max(value, 0), max);
      track.scrollTo({ left: rtl ? -target : target, behavior: "smooth" });
    },
    [measure]
  );

  const sync = useCallback(() => {
    const { pageWidth, total, offset } = measure();
    setPages(total);
    setActive(pageWidth > 0 ? Math.min(total - 1, Math.round(offset / pageWidth)) : 0);
  }, [measure]);

  const goToPage = useCallback(
    (index: number) => {
      const { pageWidth, total } = measure();
      const page = Math.min(Math.max(index, 0), total - 1);
      scrollTo(page * pageWidth);
    },
    [measure, scrollTo]
  );

  /** One card forward, back to the first card after the last one. */
  const advance = useCallback(() => {
    if (typeof document !== "undefined" && document.hidden) return;
    const { step, max, offset } = measure();
    scrollTo(offset >= max - SNAP_SLOP ? 0 : offset + step);
  }, [measure, scrollTo]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const frame = window.requestAnimationFrame(sync);
    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(sync);
    observer?.observe(track);
    return () => {
      window.cancelAnimationFrame(frame);
      track.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      observer?.disconnect();
    };
  }, [sync]);

  useEffect(() => {
    if (posts.length === 0) return;
    const timer = window.setInterval(advance, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [advance, posts.length]);

  if (posts.length === 0) return null;

  return (
    <section className="container mx-auto px-4 py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold text-primary sm:text-4xl">
            {t("مجله سلامت آنلاین")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("دانستنی‌ها و مراقبت‌های سلامتی")}
          </p>
        </div>
        <Link
          href="/blog"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-emerald-600 transition-colors hover:text-emerald-700 hover:underline dark:text-emerald-400 dark:hover:text-emerald-300"
        >
          {t("مشاهده همه مقالات")}
          <ArrowLeft className="h-4 w-4 ltr:rotate-180" aria-hidden="true" />
        </Link>
      </div>

      <ul
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {posts.map((post) => (
          <li
            key={post.id}
            className="shrink-0 basis-full snap-start sm:basis-[calc(50%-0.5rem)] lg:basis-[calc(25%-0.75rem)]"
          >
            <Link
              href={`/blog/${post.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow-xs transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                {post.coverImage ? (
                  <Image
                    src={post.coverImage}
                    alt=""
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 to-primary/[0.03] text-primary/40"
                  >
                    <CategoryIcon name={post.category?.icon} className="h-10 w-10" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-2.5 p-5">
                <h3 className="line-clamp-2 text-base font-bold leading-7 transition-colors group-hover:text-primary">
                  {post.title}
                </h3>
                {post.excerpt && (
                  <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
                    {post.excerpt}
                  </p>
                )}
                <time
                  dateTime={post.createdAt.toISOString()}
                  className="mt-auto pt-2 text-xs text-muted-foreground"
                >
                  {formatDate(post.createdAt, locale)}
                </time>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          {Array.from({ length: pages }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={t("رفتن به صفحه {index}", { index: index + 1 })}
              aria-current={index === active}
              onClick={() => goToPage(index)}
              className={cn(
                "h-2.5 rounded-full transition-all",
                index === active
                  ? "w-6 bg-primary"
                  : "w-2.5 bg-muted-foreground/30 hover:bg-muted-foreground/60"
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
};
