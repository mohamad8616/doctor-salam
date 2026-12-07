"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star, User } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/format";

export type TestimonialItem = {
  id: string;
  name: string;
  body: string;
  rating: number;
  createdAt: Date;
  doctor: { id: string; user: { name: string | null } } | null;
};

/**
 * Homepage reviews: a scroll-snap track with arrow buttons. Native scrolling is
 * kept (drag on touch, wheel on desktop), the arrows just move one page and the
 * whole track is keyboard- and screen-reader-friendly.
 */
export const TestimonialsSlider = ({
  items,
  count,
}: {
  items: TestimonialItem[];
  /** Total published reviews, which may be more than the ones loaded. */
  count: number;
}) => {
  const { t, locale } = useI18n();
  const trackRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const sync = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    // RTL tracks report a negative scrollLeft, so compare magnitudes.
    setAtStart(Math.abs(track.scrollLeft) <= 4);
    setAtEnd(max <= 4 || Math.abs(track.scrollLeft) >= max - 4);
  }, []);

  useEffect(() => {
    sync();
    const track = trackRef.current;
    if (!track) return;
    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      track.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [sync]);

  const scrollByPage = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const rtl = getComputedStyle(track).direction === "rtl";
    const distance = Math.max(track.clientWidth * 0.85, 240);
    track.scrollBy({
      left: (rtl ? -direction : direction) * distance,
      behavior: "smooth",
    });
  };

  return (
    <section className="container mx-auto px-4 py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="text-3xl font-bold">{t("نظرات کاربران")}</h2>
          <p className="text-muted-foreground">
            {t("{count} نظر ثبت‌شده از بیماران", { count })}
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={t("قبلی")}
            disabled={atStart}
            onClick={() => scrollByPage(-1)}
          >
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={t("بعدی")}
            disabled={atEnd}
            onClick={() => scrollByPage(1)}
          >
            <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <ul
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => (
          <li
            key={item.id}
            className="shrink-0 basis-full snap-start sm:basis-[calc(50%-0.5rem)] lg:basis-[calc(33.333%-0.667rem)]"
          >
            <Card className="h-full">
              <CardContent className="flex h-full flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <User className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(item.createdAt, locale)}
                      </p>
                    </div>
                  </div>
                  <Quote
                    className="h-7 w-7 shrink-0 text-primary/20"
                    aria-hidden="true"
                  />
                </div>

                <div
                  role="img"
                  aria-label={t("امتیاز {rating} از ۵", { rating: item.rating })}
                  className="flex gap-0.5 text-amber-500"
                >
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      className="h-3.5 w-3.5"
                      fill={index < item.rating ? "currentColor" : "none"}
                      strokeWidth={index < item.rating ? 0 : 1.5}
                      aria-hidden="true"
                    />
                  ))}
                </div>

                <p className="flex-1 text-sm leading-6 text-muted-foreground">
                  {item.body}
                </p>

                {item.doctor?.user.name && (
                  <Link
                    href={`/patient/book?doctor=${item.doctor.id}`}
                    className="self-start text-sm font-medium text-primary hover:underline"
                  >
                    {t("مراجعه به {name}", { name: item.doctor.user.name })}
                  </Link>
                )}
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
};
