"use client";

import { useActionState } from "react";
import { Loader2, ShieldPlus } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { promoteToDoctor } from "@/lib/admin-actions";
import { IDLE_FORM_STATE } from "@/lib/form-state";

export function PromotePatientForm({
  userId,
  categories,
}: {
  userId: string;
  categories: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(
    promoteToDoctor,
    IDLE_FORM_STATE
  );
  const { t } = useI18n();

  return (
    <form action={formAction} className="flex flex-col items-stretch gap-2 sm:flex-row">
      <input type="hidden" name="userId" value={userId} />
      <label className="sr-only" htmlFor={`category-${userId}`}>
        {t("دسته‌بندی تخصص")}
      </label>
      <NativeSelect
        id={`category-${userId}`}
        name="categoryId"
        defaultValue=""
        required
        className="h-9 sm:w-48"
      >
        <option value="" disabled>
          {t("انتخاب تخصص…")}
        </option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </NativeSelect>
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <ShieldPlus className="h-4 w-4" aria-hidden="true" />
        )}
        {t("ارتقا به پزشک")}
      </Button>
      {state.status === "error" && state.message && (
        <p role="alert" className="text-xs font-medium text-destructive sm:max-w-48">
          {state.message}
        </p>
      )}
      {state.status === "success" && state.message && (
        <p role="status" className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
          {state.message}
        </p>
      )}
    </form>
  );
}
