"use client";

import { ImageUp, Loader2 } from "lucide-react";
import { useActionState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { IDLE_FORM_STATE, type FormState } from "@/lib/form-state";
import { ImageField } from "./ImageField";

/** Compact per-row form that saves one entity's photo URL. */
export const PhotoForm = ({
  action,
  hidden,
  defaultImage,
  folderSlug,
  configured,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  hidden: Record<string, string>;
  defaultImage?: string | null;
  folderSlug: string;
  configured: boolean;
}) => {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState(action, IDLE_FORM_STATE);

  return (
    <form action={formAction} className="w-full space-y-2 sm:w-80">
      {Object.entries(hidden).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <ImageField
        name="image"
        defaultValue={defaultImage}
        folderSlug={folderSlug}
        configured={configured}
      />
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? (
            <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <ImageUp className="me-2 h-4 w-4" aria-hidden="true" />
          )}
          {t("ذخیره تصویر")}
        </Button>
        {state.message && (
          <p
            role={state.status === "error" ? "alert" : "status"}
            className={
              state.status === "error"
                ? "text-xs font-medium text-destructive"
                : "text-xs font-medium text-emerald-600 dark:text-emerald-400"
            }
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
};
