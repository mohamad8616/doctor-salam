"use client";

import { useActionState, useEffect, useRef } from "react";
import { CalendarPlus, Loader2 } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import { bookAppointment } from "@/lib/patient-actions";

export function BookingForm({
  doctors,
  defaultDoctorId,
}: {
  doctors: { id: string; name: string; specialty: string }[];
  /** Preselected from a /specialties/[slug] booking link. */
  defaultDoctorId?: string;
}) {
  const [state, formAction, pending] = useActionState(
    bookAppointment,
    IDLE_FORM_STATE
  );
  const formRef = useRef<HTMLFormElement>(null);
  const { t } = useI18n();

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  if (doctors.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("در حال حاضر پزشکی در سیستم ثبت نشده است. کمی بعد دوباره سر بزنید.")}
      </p>
    );
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-4" noValidate>
      <Field label={t("پزشک")} htmlFor="booking-doctor" error={state.fieldErrors?.doctorId}>
        <NativeSelect
          id="booking-doctor"
          name="doctorId"
          defaultValue={defaultDoctorId ?? ""}
          required
        >
          <option value="" disabled>
            {t("انتخاب پزشک…")}
          </option>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.name} — {doctor.specialty}
            </option>
          ))}
        </NativeSelect>
      </Field>

      <Field
        label={t("تاریخ و ساعت نوبت")}
        htmlFor="booking-time"
        error={state.fieldErrors?.scheduledAt}
      >
        <Input id="booking-time" name="scheduledAt" type="datetime-local" required />
      </Field>

      <Field
        label={t("علت مراجعه (اختیاری)")}
        htmlFor="booking-reason"
        error={state.fieldErrors?.reason}
      >
        <Textarea
          id="booking-reason"
          name="reason"
          rows={3}
          placeholder={t("شرح کوتاهی از مشکل خود بنویسید")}
        />
      </Field>

      {state.status !== "idle" && state.message && (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={
            state.status === "error"
              ? "text-sm font-medium text-destructive"
              : "text-sm font-medium text-emerald-600 dark:text-emerald-400"
          }
        >
          {state.message}
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
        )}
        {t("ثبت درخواست نوبت")}
      </Button>
    </form>
  );
}
