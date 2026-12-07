"use client";

import { Check, Loader2 } from "lucide-react";
import { useActionState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import { updateMediaAlt } from "@/lib/media-actions";

export const MediaAltForm = ({
  id,
  alt,
}: {
  id: string;
  alt: string | null;
}) => {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState(
    updateMediaAlt,
    IDLE_FORM_STATE
  );

  return (
    <form action={formAction} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <Input
        name="alt"
        defaultValue={alt ?? ""}
        placeholder={t("توضیح تصویر (alt)")}
        aria-label={t("توضیح تصویر (alt)")}
        className="h-8 text-xs"
      />
      <Button
        type="submit"
        size="icon"
        variant="outline"
        className="h-8 w-8 shrink-0"
        disabled={pending}
        aria-label={t("ذخیره توضیح تصویر")}
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Check className="h-4 w-4" aria-hidden="true" />
        )}
      </Button>
      {state.message && (
        <span
          role={state.status === "error" ? "alert" : "status"}
          className="sr-only"
        >
          {state.message}
        </span>
      )}
    </form>
  );
};
