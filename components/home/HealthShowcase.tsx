import {
  ArrowLeft,
  Building2,
  CalendarPlus,
  ChevronLeft,
  Menu,
  Newspaper,
  Search,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/date-format";
import type { Locale } from "@/lib/i18n/config";
import type { Translate } from "@/lib/i18n/translate";

/** Placeholder support line — replace with the real one before launch. */
const SUPPORT_PHONE = "021-91002233";

type Props = {
  t: Translate;
  locale: Locale;
  counts: { doctors: number; facilities: number; specialties: number };
};

/**
 * Landing showcase: what the platform does, a mock of the booking screen and
 * the two things visitors usually look for next (how to book, how to reach us).
 * Every number comes from the database so the copy cannot drift from the data.
 */
export const HealthShowcase = ({ t, locale, counts }: Props) => {
  const stats = [
    { value: counts.doctors, label: t("{count} پزشک متخصص", { count: counts.doctors }) },
    {
      value: counts.facilities,
      label: t("{count} مرکز درمانی", { count: counts.facilities }),
    },
    {
      value: counts.specialties,
      label: t("{count} تخصص پزشکی", { count: counts.specialties }),
    },
  ];

  const tiles = [
    { icon: CalendarPlus, label: t("رزرو نوبت") },
    { icon: Stethoscope, label: t("پزشکان") },
    { icon: Building2, label: t("مراکز درمانی") },
    { icon: Newspaper, label: t("مقالات سلامت") },
  ];

  const steps = [
    t("پزشک یا مرکز درمانی را جستجو کنید"),
    t("نوبت خالی پزشک را انتخاب کنید"),
    t("درخواست نوبت را ثبت کنید"),
  ];

  return (
    <section className="container mx-auto px-4 py-16">
      <div className="relative overflow-hidden rounded-3xl border bg-gradient-to-b from-primary/[0.07] via-card to-card px-6 py-10 shadow-sm sm:px-10 lg:px-14 lg:py-14">
        {/* Ambient tint behind the copy, clipped by the rounded frame. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 end-0 h-72 w-72 rounded-full bg-primary/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 start-0 h-80 w-80 rounded-full bg-ring/10 blur-3xl"
        />

        <div className="relative grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div className="space-y-6">
            <Badge
              variant="outline"
              className="gap-1.5 rounded-full border-primary/30 bg-primary/5 px-3 py-1 text-primary"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t("سلامت، ساده‌تر از همیشه")}
            </Badge>

            <h2 className="text-3xl font-bold leading-tight sm:text-4xl">
              {t("از جستجوی پزشک تا نوبت، در چند ثانیه")}
            </h2>

            <p className="max-w-xl leading-8 text-muted-foreground">
              {t(
                "پزشکان، بیمارستان‌ها، کلینیک‌ها و مراکز درمانی را یک‌جا جستجو کنید، پروفایل هر مرکز و متخصصانش را ببینید و همان‌جا نوبت بگیرید. مقاله‌های سلامت هم راهنمای انتخاب شما هستند."
              )}
            </p>

            <dl className="grid max-w-lg grid-cols-3 gap-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border bg-background/70 px-4 py-3 text-center backdrop-blur"
                >
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="text-2xl font-bold tabular-nums text-primary">
                    {formatNumber(stat.value, locale)}
                  </dd>
                  <dd className="mt-0.5 text-xs text-muted-foreground">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/patient/book">
                  <CalendarPlus className="me-2 h-4 w-4" aria-hidden="true" />
                  {t("رزرو نوبت")}
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/find">
                  <Search className="me-2 h-4 w-4" aria-hidden="true" />
                  {t("جستجو و رزرو نوبت")}
                </Link>
              </Button>
            </div>
          </div>

          {/* Phone mock-up of the app screen; decorative only. */}
          <div aria-hidden="true" className="relative mx-auto w-full max-w-[300px]">
            <div className="absolute inset-x-4 bottom-4 top-10 rounded-[3rem] bg-primary/20 blur-2xl" />
            <div className="relative rounded-[2.75rem] border-[10px] border-foreground/85 bg-foreground/85 shadow-2xl shadow-primary/20">
              <div className="absolute start-1/2 top-3 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-foreground/85 rtl:translate-x-1/2" />
              <div className="space-y-3 rounded-[2rem] bg-background px-4 pb-5 pt-11">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
                      س
                    </span>
                    <span className="text-xs font-semibold">
                      {t("سیستم نوبت دهی آنلاین")}
                    </span>
                  </div>
                  <Menu className="h-4 w-4 text-muted-foreground" />
                </div>

                <div className="flex items-center gap-2 rounded-xl border bg-muted/50 px-3 py-2">
                  <Search className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-[11px] text-muted-foreground">
                    {t("جستجوی نام پزشک یا تخصص")}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {tiles.map(({ icon: TileIcon, label }) => (
                    <div
                      key={label}
                      className="rounded-xl border bg-card p-2.5 text-center shadow-xs"
                    >
                      <TileIcon
                        className="mx-auto mb-1.5 h-4 w-4 text-primary"
                        aria-hidden="true"
                      />
                      <p className="text-[10px] font-medium leading-4">{label}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-gradient-to-br from-primary to-primary/70 p-3 text-primary-foreground">
                  <p className="text-[11px] font-semibold">
                    {t("مقالات سلامت")}
                  </p>
                  <p className="mt-1 text-[10px] leading-4 opacity-90">
                    {t("راهنمای سلامت از پزشکان")}
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-primary-foreground/15 px-2 py-1 text-[10px] font-medium">
                    {t("مشاهده مقالات")}
                    <ChevronLeft className="h-3 w-3" />
                  </span>
                </div>

                <div className="flex items-center justify-center gap-1.5 pt-1">
                  <span className="h-1.5 w-4 rounded-full bg-primary" />
                  <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
                  <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative mt-12 grid gap-4 border-t pt-8 md:grid-cols-2">
          <div className="rounded-2xl border bg-background/60 p-5 backdrop-blur">
            <h3 className="mb-3 flex items-center gap-2 font-semibold">
              <CalendarPlus className="h-4 w-4 text-primary" aria-hidden="true" />
              {t("راهنمای نوبت‌گیری")}
            </h3>
            <ol className="space-y-2">
              {steps.map((step, index) => (
                <li key={step} className="flex items-start gap-2.5 text-sm">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                    {index + 1}
                  </span>
                  <span className="leading-6 text-muted-foreground">{step}</span>
                </li>
              ))}
            </ol>
            <Button asChild variant="ghost" size="sm" className="mt-3 -ms-2">
              <Link href="/find">
                {t("شروع جستجو")}
                <ArrowLeft className="ms-1.5 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="rounded-2xl border bg-background/60 p-5 backdrop-blur">
            <h3 className="mb-1 flex items-center gap-2 font-semibold">
              <Stethoscope className="h-4 w-4 text-primary" aria-hidden="true" />
              {t("ارتباط با پشتیبانی")}
            </h3>
            <p className="text-sm leading-6 text-muted-foreground">
              {t(
                "برای پیگیری نوبت، لغو آن یا هر پرسشی درباره حساب کاربری با ما تماس بگیرید."
              )}
            </p>
            <a
              href={`tel:${SUPPORT_PHONE.replace(/-/g, "")}`}
              dir="ltr"
              className="mt-3 inline-block text-2xl font-bold tracking-tight text-primary hover:underline"
            >
              {SUPPORT_PHONE}
            </a>
            <p className="mt-1 text-xs text-muted-foreground">
              {t("هر روز هفته، از ۹ صبح تا ۲۱")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
