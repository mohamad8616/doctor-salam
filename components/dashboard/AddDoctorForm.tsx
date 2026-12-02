"use client";

import { useActionState, useEffect, useRef } from "react";
import { Loader2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { addDoctor } from "@/lib/admin-actions";
import { IDLE_FORM_STATE } from "@/lib/form-state";

export function AddDoctorForm({
  categories,
}: {
  categories: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(addDoctor, IDLE_FORM_STATE);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  const fieldError = (name: string) => state.fieldErrors?.[name];

  return (
    <form ref={formRef} action={formAction} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="نام و نام خانوادگی" htmlFor="doctor-name" error={fieldError("name")}>
          <Input id="doctor-name" name="name" autoComplete="name" required />
        </Field>

        <Field label="ایمیل" htmlFor="doctor-email" error={fieldError("email")}>
          <Input
            id="doctor-email"
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            required
          />
        </Field>

        <Field
          label="رمز عبور اولیه"
          htmlFor="doctor-password"
          error={fieldError("password")}
          hint="پزشک می‌تواند بعدا رمز خود را تغییر دهد."
        >
          <Input
            id="doctor-password"
            name="password"
            type="password"
            dir="ltr"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </Field>

        <Field label="تخصص" htmlFor="doctor-specialty" error={fieldError("specialty")}>
          <Input
            id="doctor-specialty"
            name="specialty"
            placeholder="مثلا متخصص داخلی"
            required
          />
        </Field>

        <Field
          label="دسته‌بندی"
          htmlFor="doctor-category"
          error={fieldError("categoryId")}
          hint="دسته‌بندی نمایش پزشک در بخش «جستجوی پزشک» است."
        >
          <NativeSelect id="doctor-category" name="categoryId" defaultValue="">
            <option value="">بدون دسته‌بندی</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field
          label="شماره نظام پزشکی (اختیاری)"
          htmlFor="doctor-license"
          error={fieldError("licenseId")}
        >
          <Input id="doctor-license" name="licenseId" dir="ltr" />
        </Field>
      </div>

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
          <UserPlus className="h-4 w-4" aria-hidden="true" />
        )}
        افزودن پزشک
      </Button>
    </form>
  );
}
