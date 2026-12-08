"use client";

import { Loader2, Pencil, Save } from "lucide-react";
import { useActionState, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateCategory } from "@/lib/admin-actions";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import { CategoryStyleFields } from "./CategoryStyleFields";

export type CategoryValues = {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  tint: string | null;
  position: number;
  showOnHome: boolean;
};

/** Edits one category: its text, its tile (icon + colour) and its placement. */
export function CategoryEditDialog({ category }: { category: CategoryValues }) {
  const { t, dir } = useI18n();
  const [state, formAction, pending] = useActionState(updateCategory, IDLE_FORM_STATE);
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" size="sm" variant="ghost">
          <Pencil className="h-4 w-4" aria-hidden="true" />
          {t("ویرایش")}
        </Button>
      </DialogTrigger>

      <DialogContent dir={dir} className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("ویرایش دسته‌بندی")}</DialogTitle>
          <DialogDescription>{category.name}</DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4" noValidate>
          <input type="hidden" name="id" value={category.id} />

          <Field
            label={t("نام دسته‌بندی")}
            htmlFor={`category-name-${category.id}`}
            error={state.fieldErrors?.name}
          >
            <Input
              id={`category-name-${category.id}`}
              name="name"
              defaultValue={category.name}
              required
            />
          </Field>

          <Field
            label={t("توضیح کوتاه (اختیاری)")}
            htmlFor={`category-description-${category.id}`}
            error={state.fieldErrors?.description}
          >
            <Textarea
              id={`category-description-${category.id}`}
              name="description"
              defaultValue={category.description ?? ""}
              rows={2}
            />
          </Field>

          <CategoryStyleFields
            icon={category.icon}
            tint={category.tint}
            position={category.position}
            showOnHome={category.showOnHome}
          />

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

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {t("بستن")}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              {t("ذخیره تغییرات")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
