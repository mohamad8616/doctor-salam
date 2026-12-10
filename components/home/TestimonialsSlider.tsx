"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Quote, Star, User } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/components/i18n/I18nProvider";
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

/** Autoplay delay for the reviews track, in milliseconds. */
const AUTOPLAY_MS = 3000;
/** Ignore scroll deltas smaller than this when deciding "at the start/end". */
const EDGE_SLOP = 4;
/** Horizontal travel before a pointer press turns into a drag. */
const DRAG_SLOP = 5;
/** Minimum gap between two touchpad steps, so one flick moves one card. */
const WHEEL_STEP_MS = 250;

/**
 * Homepage reviews: a scroll-snap track with dot controls underneath.
 *
 * Direction rule: the row always follows the gesture, mirrored for RTL. In
 * English a swipe left shows the next review; in Persian a swipe right shows
 * the next review (a swipe left goes back), which is also how the browser pans
 * an RTL track natively. Touch therefore keeps native scrolling — with its
 * momentum and snapping — while mouse/pen drags (which the browser does not
 * do) reproduce the same rule by hand.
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
  const wheelAt = useRef(0);
  const [active, setActive] = useState(0);
  const [positions, setPositions] = useState(1);

  const drag = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    startScroll: 0,
    dx: 0,
    rtl: false,
  });

  /** Card width plus the gap between cards, and the furthest scroll offset. */
  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return { step: 0, max: 0, rtl: false };
    const first = track.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(track).columnGap || "0") || 0;
    const step = (first?.getBoundingClientRect().width ?? track.clientWidth) + gap;
    const max = Math.max(track.scrollWidth - track.clientWidth, 0);
    const rtl = getComputedStyle(track).direction === "rtl";
    return { step: step > 0 ? step : track.clientWidth, max, rtl };
  }, []);

  /** Distance scrolled, always positive (RTL tracks report negative offsets). */
  const offset = (track: HTMLElement) => Math.abs(track.scrollLeft);

  const sync = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const { step, max } = measure();
    const total = max <= EDGE_SLOP ? 1 : Math.round(max / step) + 1;
    setPositions(total);
    setActive(Math.min(total - 1, Math.round(offset(track) / step)));
  }, [measure]);

  const goTo = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const { step, max, rtl } = measure();
      const target = Math.min(Math.max(index, 0) * step, Math.max(max, 0));
      track.scrollTo({
        left: rtl ? -target : target,
        behavior: "smooth",
      });
    },
    [measure]
  );

  const currentIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;
    const { step } = measure();
    return Math.round(offset(track) / step);
  }, [measure]);

  /** Move `delta` cards: +1 is forward (to the left in RTL, to the right in LTR). */
  const stepBy = useCallback(
    (delta: number, wrap = false) => {
      const track = trackRef.current;
      if (!track) return;
      const { step, max } = measure();
      const position = offset(track);
      if (wrap && delta > 0 && position >= max - EDGE_SLOP) {
        goTo(0);
        return;
      }
      if (wrap && delta < 0 && position <= EDGE_SLOP) {
        goTo(Math.round(max / step));
        return;
      }
      goTo(currentIndex() + delta);
    },
    [currentIndex, goTo, measure]
  );

  // Autoplay: one card every three seconds, looping, for as long as the slider exists.
  const advance = useCallback(() => {
    if (drag.current.active) return;
    if (typeof document !== "undefined" && document.hidden) return;
    stepBy(1, true);
  }, [stepBy]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    // Measure after paint; ResizeObserver keeps the dots in sync on layout changes.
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

  // Touchpad swipes: one gesture burst moves one card, in the same direction as
  // dragging. Native wheel listeners are the only way to preventDefault here.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const now = Date.now();
      if (now - wheelAt.current < WHEEL_STEP_MS) return;
      wheelAt.current = now;
      // A leftward flick (deltaX > 0) is forward in English and back in Persian.
      const rtl = getComputedStyle(track).direction === "rtl";
      const left = event.deltaX > 0;
      stepBy(rtl ? (left ? -1 : 1) : left ? 1 : -1);
    };
    track.addEventListener("wheel", onWheel, { passive: false });
    return () => track.removeEventListener("wheel", onWheel);
  }, [stepBy]);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = window.setInterval(advance, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [advance, items.length]);

  // Mouse and pen drags. Touch is left to the browser's native panning, which
  // already follows the finger (mirrored for RTL) and keeps its momentum.
  const onPointerDown = (event: React.PointerEvent<HTMLUListElement>) => {
    const track = trackRef.current;
    if (!track || event.pointerType === "touch") return;
    drag.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startY: event.clientY,
      startScroll: track.scrollLeft,
      dx: 0,
      rtl: getComputedStyle(track).direction === "rtl",
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLUListElement>) => {
    const track = trackRef.current;
    if (!track || !drag.current.active) return;
    const dx = event.clientX - drag.current.startX;
    const dy = event.clientY - drag.current.startY;
    if (!drag.current.moved) {
      if (Math.abs(dx) < DRAG_SLOP && Math.abs(dy) < DRAG_SLOP) return;
      drag.current.moved = true;
      try {
        track.setPointerCapture(event.pointerId);
      } catch {
        // Some synthetic pointers cannot be captured; dragging still works.
      }
      track.style.scrollSnapType = "none";
      track.style.cursor = "grabbing";
    }
    event.preventDefault();
    drag.current.dx = dx;
    // The row follows the finger in both languages: in RTL the scroll offset is
    // negative, so the same subtraction moves the row the mirrored way.
    track.scrollLeft = drag.current.startScroll - dx;
  };

  const endDrag = () => {
    const track = trackRef.current;
    if (!track || !drag.current.active) return;
    drag.current.active = false;
    track.style.scrollSnapType = "";
    track.style.cursor = "";
    if (!drag.current.moved) return;

    const { step } = measure();
    const startIndex = Math.round(Math.abs(drag.current.startScroll) / step);
    const landed = Math.round(offset(track) / step);
    if (landed !== startIndex) {
      // Dragged most of the way (or across several cards): keep the nearest one.
      goTo(landed);
    } else if (Math.abs(drag.current.dx) > Math.min(step * 0.12, 70)) {
      // A short flick still counts as one card, so a light swipe advances.
      // Forward is "drag left" in English and "drag right" in RTL.
      const forward = drag.current.rtl
        ? drag.current.dx > 0
        : drag.current.dx < 0;
      goTo(startIndex + (forward ? 1 : -1));
    } else {
      goTo(startIndex);
    }
  };

  // A drag that ends on a card should not follow its link.
  const onClickCapture = (event: React.MouseEvent<HTMLUListElement>) => {
    if (!drag.current.moved) return;
    drag.current.moved = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <section className="container mx-auto px-4 py-16">
      <div className="mb-8 space-y-1.5">
        <h2 className="text-3xl font-bold">{t("نظرات کاربران")}</h2>
        <p className="text-muted-foreground">
          {t("{count} نظر ثبت‌شده از بیماران", { count })}
        </p>
      </div>

      <ul
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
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
                    prefetch={false}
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

      {positions > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          {Array.from({ length: positions }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={t("رفتن به نظر {index}", { index: index + 1 })}
              aria-current={index === active}
              onClick={() => goTo(index)}
              className={`h-2.5 rounded-full transition-all ${
                index === active
                  ? "w-6 bg-primary"
                  : "w-2.5 bg-muted-foreground/30 hover:bg-muted-foreground/60"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
};
