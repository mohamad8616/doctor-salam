"use client";

import { useActionState, useEffect, useRef } from "react";
import { FilePlus2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { issuePrescription } from "@/lib/doctor-actions";
import { IDLE_FORM_STATE } from "@/lib/form-state";

export type PrescriptionTarget = {
  id: string;
  patientName: string;
  scheduledAt: string;
};

export function PrescriptionForm({
  appointments,
  defaultAppointmentId,
}: {
  appointments: PrescriptionTarget[];
  defaultAppointmentId?: string;
}) {
  const [state, formAction, pending] = useActionState(
    issuePrescription,
    IDLE_FORM_STATE
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  if (appointments.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        هنوز بیمار پذیرش‌شده‌ای ندارید. بعد از پذیرش بیمار در بخش «بیماران من»،
        می‌توانید برای او نسخه بنویسید.
      </p>
    );
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-4" noValidate>
      <Field
        label="بیمار و نوبت"
        htmlFor="prescription-appointment"
        error={state.fieldErrors?.appointmentId}
        hint="فقط نوبت‌های پذیرش‌شده شما در این لیست هستند."
      >
        <NativeSelect
          id="prescription-appointment"
          name="appointmentId"
          defaultValue={defaultAppointmentId ?? ""}
          required
        >
          <option value="" disabled>
            انتخاب بیمار…
          </option>
          {appointments.map((appointment) => (
            <option key={appointment.id} value={appointment.id}>
              {appointment.patientName} — {appointment.scheduledAt}
            </option>
          ))}
        </NativeSelect>
      </Field>

      <Field
        label="تشخیص بیماری"
        htmlFor="prescription-diagnosis"
        error={state.fieldErrors?.diagnosis}
      >
        <Input
          id="prescription-diagnosis"
          name="diagnosis"
          placeholder="مثلا عفونت گلو"
          required
        />
      </Field>

      <Field
        label="داروها و توصیه‌های درمانی"
        htmlFor="prescription-notes"
        error={state.fieldErrors?.notes}
        hint="هر دارو را با دوز و مدت مصرف بنویسید."
      >
        <Textarea
          id="prescription-notes"
          name="notes"
          rows={5}
          placeholder={"۱. آموکسی‌سیلین ۵۰۰ میلی‌گرم، هر ۸ ساعت، ۷ روز\n۲. استراحت و مصرف مایعات"}
          required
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
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
        )}
        ثبت نسخه
      </Button>
    </form>
  );
}
