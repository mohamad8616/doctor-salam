"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { loadDoctorAvailability } from "@/lib/booking-actions";
import {
  addDays,
  BOOKING_HORIZON_DAYS,
  dateFromDayKey,
  dayKey,
  isSlotPast,
  slotsOfDay,
  startOfWeek,
  type Slot,
} from "@/lib/booking-slots";
import {
  formatClock,
  formatDayNumber,
  formatDayRange,
  formatMonthDay,
  formatNumber,
  formatWeekday,
} from "@/lib/date-format";
import { toLatinDigits } from "@/lib/digits";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import { bookAppointment } from "@/lib/patient-actions";
import { cn } from "@/lib/utils";

export type BookingDoctor = {
  id: string;
  name: string;
  specialty: string;
  city?: string | null;
};

const STEPS = ["انتخاب زمان", "اطلاعات کاربر", "بررسی و تایید"] as const;

const weekDays = (start: Date) =>
  Array.from({ length: 7 }, (_, index) => addDays(start, index));

/**
 * Three-step appointment booking: pick a day and a free slot from the doctor's
 * real availability, enter contact details, then review and confirm on the
 * server (`bookAppointment`).
 *
 * The page passes the first week of bookings, so changing week or doctor is the
 * only thing that needs a round trip.
 */
export function BookingWizard({
  doctors,
  defaultDoctorId,
  patientName,
  nowIso,
  initialWeekKey,
  initialBooked,
}: {
  doctors: BookingDoctor[];
  /** Preselected from a doctor profile or a specialty page. */
  defaultDoctorId?: string;
  /** The signed-in patient's name, used to prefill step two. */
  patientName: string;
  nowIso: string;
  /** "YYYY-MM-DD" of the Saturday the wizard opens on. */
  initialWeekKey: string;
  initialBooked: string[];
}) {
  const { t, locale } = useI18n();
  const [state, formAction, pending] = useActionState(
    bookAppointment,
    IDLE_FORM_STATE
  );

  const nowTime = new Date(nowIso).getTime();

  /** First day of this week that still has a free slot. */
  const firstOpenDay = (days: Date[], busy: Set<string>) =>
    days.find((day) =>
      slotsOfDay(day).some((group) =>
        group.slots.some(
          (slot) => !busy.has(slot.iso) && !isSlotPast(slot.iso, nowTime)
        )
      )
    ) ?? days[0];

  const [doctorId, setDoctorId] = useState(
    defaultDoctorId ?? doctors[0]?.id ?? ""
  );
  const [weekStart, setWeekStart] = useState(() =>
    dateFromDayKey(initialWeekKey)
  );
  const [booked, setBooked] = useState<Set<string>>(
    () => new Set(initialBooked)
  );
  const [selectedDay, setSelectedDay] = useState<string>(() =>
    dayKey(
      firstOpenDay(weekDays(dateFromDayKey(initialWeekKey)), new Set(initialBooked))
    )
  );
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [step, setStep] = useState(1);
  const [name, setName] = useState(patientName);
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  // Guards against an older response overwriting a newer week.
  const requestId = useRef(0);

  // On a phone the step buttons sit at the bottom of a long card, so the new
  // step would open far above the fold. Move the wizard back into view (and
  // announce the step) whenever the step changes.
  const wizardRef = useRef<HTMLDivElement>(null);
  const firstStep = useRef(true);

  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    wizardRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  }, [step]);

  const doctor = doctors.find((item) => item.id === doctorId);
  const days = useMemo(() => weekDays(weekStart), [weekStart]);

  const freeByDay = useMemo(() => {
    const counts = new Map<string, number>();
    for (const day of days) {
      let free = 0;
      for (const group of slotsOfDay(day)) {
        for (const slot of group.slots) {
          if (booked.has(slot.iso) || isSlotPast(slot.iso, nowTime)) continue;
          free += 1;
        }
      }
      counts.set(dayKey(day), free);
    }
    return counts;
  }, [days, booked, nowTime]);

  const dayGroups = slotsOfDay(dateFromDayKey(selectedDay));
  const noFreeSlots = dayGroups.every((group) =>
    group.slots.every(
      (slot) => booked.has(slot.iso) || isSlotPast(slot.iso, nowTime)
    )
  );

  const thisWeek = startOfWeek(new Date(nowIso));
  const lastStart = addDays(thisWeek, BOOKING_HORIZON_DAYS);
  const canGoBack = weekStart.getTime() > thisWeek.getTime();
  const canGoForward = addDays(weekStart, 7).getTime() <= lastStart.getTime();

  /** "چهارشنبه ۱۸ آذر — ۱۴:۲۰" for the summary and review cards. */
  const slotLabel =
    selectedSlot && selectedDay
      ? `${formatWeekday(selectedDay, locale)} ${formatMonthDay(
          selectedDay,
          locale
        )} — ${formatClock(selectedSlot.hour, selectedSlot.minute, locale)}`
      : null;

  /** Loads one week of a doctor's bookings and opens its first free day. */
  const loadWeek = async (nextDoctorId: string, nextWeekStart: Date) => {
    const ticket = ++requestId.current;
    const nextDays = weekDays(nextWeekStart);
    setWeekStart(nextWeekStart);
    setSelectedSlot(null);
    setLoadingSlots(true);
    try {
      const result = await loadDoctorAvailability({
        doctorId: nextDoctorId,
        from: nextWeekStart.toISOString(),
        to: addDays(nextWeekStart, 7).toISOString(),
      });
      if (ticket !== requestId.current) return;
      const busy = new Set(result.booked);
      setBooked(busy);
      setSelectedDay(dayKey(firstOpenDay(nextDays, busy)));
    } catch {
      if (ticket !== requestId.current) return;
      setBooked(new Set());
      setSelectedDay(dayKey(nextDays[0]));
    } finally {
      if (ticket === requestId.current) setLoadingSlots(false);
    }
  };

  const chooseDoctor = (nextId: string) => {
    setDoctorId(nextId);
    setStep(1);
    void loadWeek(nextId, weekStart);
  };

  const shiftWeek = (weeks: number) => {
    void loadWeek(doctorId, addDays(weekStart, weeks * 7));
  };

  const validateDetails = () => {
    const next: { name?: string; phone?: string } = {};
    if (name.trim().length < 2) {
      next.name = t("نام و نام خانوادگی را کامل بنویسید.");
    }
    if (!/^09\d{9}$/.test(toLatinDigits(phone).replace(/\D/g, ""))) {
      next.phone = t("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.");
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  if (doctors.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("در حال حاضر پزشکی در سیستم ثبت نشده است. کمی بعد دوباره سر بزنید.")}
      </p>
    );
  }

  if (state.status === "success") {
    return (
      <Card className="text-center">
        <CardContent className="space-y-4 p-10">
          <CalendarCheck
            className="mx-auto h-12 w-12 text-primary"
            aria-hidden="true"
          />
          <p role="status" className="text-lg font-semibold">
            {state.message}
          </p>
          {slotLabel && (
            <p className="text-sm text-muted-foreground">{slotLabel}</p>
          )}
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild>
              <Link href="/patient/appointments">{t("نوبت‌های من")}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/patient/dashboard">{t("داشبورد")}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div ref={wizardRef} className="scroll-mt-24 space-y-6">
      <StepBar current={step} />
      <p className="sr-only" aria-live="polite">
        {t("مرحله {current} از {total}: {title}", {
          current: formatNumber(step, locale),
          total: formatNumber(STEPS.length, locale),
          title: t(STEPS[step - 1]),
        })}
      </p>

      <form action={formAction}>
        <input type="hidden" name="doctorId" value={doctorId} />
        <input
          type="hidden"
          name="scheduledAt"
          value={selectedSlot?.iso ?? ""}
        />
        <input type="hidden" name="patientName" value={name} />
        <input type="hidden" name="patientPhone" value={phone} />
        <input type="hidden" name="reason" value={reason} />

        <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
          <div className="space-y-6">
            {step === 1 && (
              <Card>
                <CardHeader className="gap-4 border-b pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!canGoBack || loadingSlots}
                      onClick={() => shiftWeek(-1)}
                    >
                      <ChevronRight aria-hidden="true" />
                      {t("هفته قبل")}
                    </Button>
                    <CardTitle className="text-base font-semibold">
                      {formatDayRange(
                        dayKey(days[0]),
                        dayKey(days[days.length - 1]),
                        locale
                      )}
                    </CardTitle>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!canGoForward || loadingSlots}
                      onClick={() => shiftWeek(1)}
                    >
                      {t("هفته بعد")}
                      <ChevronLeft aria-hidden="true" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                    {days.map((day) => {
                      const key = dayKey(day);
                      const free = freeByDay.get(key) ?? 0;
                      const active = key === selectedDay;
                      const closed = free === 0;
                      return (
                        <button
                          key={key}
                          type="button"
                          disabled={closed}
                          aria-pressed={active}
                          onClick={() => {
                            setSelectedDay(key);
                            setSelectedSlot(null);
                          }}
                          className={cn(
                            "flex cursor-pointer flex-col items-center gap-1 rounded-lg border px-1 py-2 text-center transition-colors duration-200",
                            active
                              ? "border-primary bg-primary/5 text-primary"
                              : "border-border hover:border-primary/50",
                            closed &&
                              "cursor-not-allowed border-dashed text-muted-foreground opacity-60 hover:border-border"
                          )}
                        >
                          <span className="text-[11px] text-muted-foreground">
                            {formatWeekday(key, locale)}
                          </span>
                          <span className="text-lg font-semibold leading-none">
                            {formatDayNumber(key, locale)}
                          </span>
                          <span className="text-[10px] leading-tight">
                            {free > 0
                              ? t("{count} نوبت خالی", {
                                  count: formatNumber(free, locale),
                                })
                              : t("بدون نوبت")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </CardHeader>

                <CardContent className="space-y-6 pt-6">
                  {loadingSlots ? (
                    <p className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      {t("در حال دریافت ساعت‌های خالی…")}
                    </p>
                  ) : (
                    <>
                      {dayGroups.map((group) => {
                        const freeSlots = group.slots.filter(
                          (slot) =>
                            !booked.has(slot.iso) &&
                            !isSlotPast(slot.iso, nowTime)
                        );
                        if (freeSlots.length === 0) return null;
                        return (
                          <section key={group.window.key} className="space-y-3">
                            <h3 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                              <Clock className="h-4 w-4" aria-hidden="true" />
                              {t(group.window.label)}
                              <span className="h-px flex-1 bg-border" />
                            </h3>
                            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                              {freeSlots.map((slot) => {
                                const active = slot.iso === selectedSlot?.iso;
                                return (
                                  <button
                                    key={slot.iso}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => setSelectedSlot(slot)}
                                    className={cn(
                                      "h-10 cursor-pointer rounded-md border text-sm font-medium transition-colors duration-200",
                                      active
                                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                                        : "border-border text-foreground hover:border-primary/60 hover:text-primary"
                                    )}
                                  >
                                    {formatClock(slot.hour, slot.minute, locale)}
                                  </button>
                                );
                              })}
                            </div>
                          </section>
                        );
                      })}

                      {noFreeSlots && (
                        <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
                          {t(
                            "برای این روز نوبت خالی نیست. روز دیگری را از نوار بالا انتخاب کنید."
                          )}
                        </p>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            {step === 2 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{t("اطلاعات شما")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Field
                    label={t("نام و نام خانوادگی")}
                    htmlFor="booking-name"
                    error={errors.name ?? state.fieldErrors?.patientName}
                  >
                    <Input
                      id="booking-name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      autoComplete="name"
                      required
                    />
                  </Field>

                  <Field
                    label={t("شماره موبایل")}
                    htmlFor="booking-phone"
                    hint={t("پزشک برای هماهنگی نوبت با این شماره تماس می‌گیرد.")}
                    error={errors.phone ?? state.fieldErrors?.patientPhone}
                  >
                    <Input
                      id="booking-phone"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      inputMode="tel"
                      dir="ltr"
                      placeholder="09xxxxxxxxx"
                      autoComplete="tel"
                      required
                    />
                  </Field>

                  <Field
                    label={t("شرح حال (اختیاری)")}
                    htmlFor="booking-reason"
                    error={state.fieldErrors?.reason}
                  >
                    <Textarea
                      id="booking-reason"
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      rows={4}
                      maxLength={300}
                      placeholder={t(
                        "علائم و مشکلی که برای پزشک مهم است را بنویسید."
                      )}
                    />
                  </Field>

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setStep(1)}
                  >
                    {t("بازگشت به انتخاب زمان")}
                  </Button>
                </CardContent>
              </Card>
            )}

            {step === 3 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{t("بررسی نوبت")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <dl className="divide-y text-sm">
                    <ReviewRow label={t("پزشک")} value={doctor?.name ?? ""} />
                    <ReviewRow
                      label={t("تخصص")}
                      value={doctor?.specialty ?? ""}
                    />
                    <ReviewRow
                      label={t("زمان نوبت")}
                      value={slotLabel ?? "—"}
                    />
                    <ReviewRow label={t("نام بیمار")} value={name} />
                    <ReviewRow
                      label={t("شماره موبایل")}
                      value={toLatinDigits(phone)}
                      ltr
                    />
                    {reason.trim() && (
                      <ReviewRow label={t("شرح حال")} value={reason} />
                    )}
                  </dl>

                  {state.status === "error" && state.message && (
                    <p
                      role="alert"
                      className="text-sm font-medium text-destructive"
                    >
                      {state.message}
                    </p>
                  )}

                  <p className="text-xs text-muted-foreground">
                    {t(
                      "درخواست شما با وضعیت «در انتظار تایید» ثبت می‌شود و پزشک آن را می‌پذیرد."
                    )}
                  </p>

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setStep(2)}
                  >
                    {t("ویرایش اطلاعات")}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <Card>
              <CardContent className="space-y-4 p-5 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Stethoscope className="h-7 w-7" aria-hidden="true" />
                </div>

                {step === 1 ? (
                  <div className="space-y-1">
                    <NativeSelect
                      aria-label={t("پزشک")}
                      value={doctorId}
                      disabled={loadingSlots}
                      onChange={(event) => chooseDoctor(event.target.value)}
                    >
                      {doctors.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} — {item.specialty}
                        </option>
                      ))}
                    </NativeSelect>
                    <p className="text-xs text-muted-foreground">
                      {doctor?.city ?? doctor?.specialty}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="font-semibold">{doctor?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {doctor?.specialty}
                    </p>
                  </div>
                )}

                <div className="space-y-1 rounded-md bg-muted/60 p-3 text-sm">
                  <p className="text-xs text-muted-foreground">
                    {t("زمان نوبت")}
                  </p>
                  {selectedSlot && selectedDay ? (
                    <>
                      <p className="font-medium">
                        {formatWeekday(selectedDay, locale)}{" "}
                        {formatMonthDay(selectedDay, locale)}
                      </p>
                      <p className="font-medium">
                        {formatClock(
                          selectedSlot.hour,
                          selectedSlot.minute,
                          locale
                        )}
                      </p>
                    </>
                  ) : (
                    <p className="text-muted-foreground">{t("انتخاب نشده")}</p>
                  )}
                </div>

                {step === 1 && (
                  <>
                    <Button
                      type="button"
                      className="w-full"
                      disabled={!selectedSlot}
                      onClick={() => setStep(2)}
                    >
                      {t("ادامه")}
                    </Button>
                    {!selectedSlot && (
                      <p className="text-[11px] leading-relaxed text-muted-foreground">
                        {t("برای ادامه، یک ساعت را انتخاب کنید.")}
                      </p>
                    )}
                  </>
                )}
                {step === 2 && (
                  <Button
                    type="button"
                    className="w-full"
                    onClick={() => {
                      if (validateDetails()) setStep(3);
                    }}
                  >
                    {t("ادامه")}
                  </Button>
                )}
                {step === 3 && (
                  <Button type="submit" className="w-full" disabled={pending}>
                    {pending ? (
                      <Loader2 className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Check aria-hidden="true" />
                    )}
                    {t("ثبت نهایی نوبت")}
                  </Button>
                )}

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                  <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("رزرو برای حساب {name}", { name: patientName })}
                </p>
              </CardContent>
            </Card>
          </aside>
        </div>
      </form>
    </div>
  );
}

function StepBar({ current }: { current: number }) {
  const { t, locale } = useI18n();
  return (
    <ol className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm">
      {STEPS.map((label, index) => {
        const number = index + 1;
        const done = current > number;
        const active = current === number;
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className="flex items-center gap-2"
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  "hidden h-px w-8 sm:block",
                  done || active ? "bg-primary/60" : "bg-border"
                )}
              />
            )}
            <span
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold",
                done && "border-primary bg-primary text-primary-foreground",
                active && "border-primary text-primary",
                !done && !active && "border-border text-muted-foreground"
              )}
            >
              {done ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                formatNumber(number, locale)
              )}
            </span>
            <span
              className={cn(
                active ? "font-medium text-foreground" : "text-muted-foreground"
              )}
            >
              {t(label)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function ReviewRow({
  label,
  value,
  ltr,
}: {
  label: string;
  value: string;
  ltr?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 first:pt-0 last:pb-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        className={cn("text-end font-medium", ltr && "tabular-nums")}
        dir={ltr ? "ltr" : undefined}
      >
        {value}
      </dd>
    </div>
  );
}
