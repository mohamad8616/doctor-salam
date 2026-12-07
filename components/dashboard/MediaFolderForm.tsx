"use client";

import { FolderPlus, Loader2 } from "lucide-react";
import { useActionState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createMediaFolder } from "@/lib/media-actions";
import { IDLE_FORM_STATE } from "@/lib/form-state";

export const MediaFolderForm = () => {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState(
    createMediaFolder,
    IDLE_FORM_STATE
  );

  return (
    <form action={formAction} className="space-y-2">
      <div className="flex gap-2">
        <Input
          name="name"
          placeholder={t("نام پوشه جدید")}
          aria-label={t("نام پوشه جدید")}
          required
        />
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <FolderPlus className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="ms-2 hidden sm:inline">{t("افزودن پوشه")}</span>
        </Button>
      </div>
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
    </form>
  );
};
