"use client";

import { useActionState, useEffect, useRef } from "react";
import { FolderPlus, Loader2 } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createCategory } from "@/lib/admin-actions";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import { CategoryStyleFields } from "./CategoryStyleFields";

export function CategoryForm() {
  const [state, formAction, pending] = useActionState(createCategory, IDLE_FORM_STATE);
  const formRef = useRef<HTMLFormElement>(null);
  const { t } = useI18n();

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4" noValidate>
      <Field label={t("نام دسته‌بندی")} htmlFor="category-name" error={state.fieldErrors?.name}>
        <Input
          id="category-name"
          name="name"
          placeholder={t("مثلا قلب و عروق")}
          required
        />
      </Field>

      <Field
        label={t("توضیح کوتاه (اختیاری)")}
        htmlFor="category-description"
        error={state.fieldErrors?.description}
      >
        <Textarea
          id="category-description"
          name="description"
          rows={2}
          placeholder={t("این دسته‌بندی چه پزشکانی را شامل می‌شود؟")}
        />
      </Field>

      <CategoryStyleFields />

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
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
        )}
        {t("افزودن دسته‌بندی")}
      </Button>
    </form>
  );
}
