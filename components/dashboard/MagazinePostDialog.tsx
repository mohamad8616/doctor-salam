"use client";

import { Loader2, Save, SlidersHorizontal } from "lucide-react";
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
import { updateMagazineSettings } from "@/lib/blog-actions";
import { IDLE_FORM_STATE } from "@/lib/form-state";
import { ImageField } from "./ImageField";

export type MagazinePostValues = {
  id: string;
  title: string;
  coverImage: string | null;
  showOnHome: boolean;
  homeOrder: number;
};

/** Edits what one article looks like inside the home page magazine row. */
export function MagazinePostDialog({
  post,
  library,
  configured,
}: {
  post: MagazinePostValues;
  library: { id: string; url: string; name: string }[];
  configured: boolean;
}) {
  const { t, dir } = useI18n();
  const [state, formAction, pending] = useActionState(
    updateMagazineSettings,
    IDLE_FORM_STATE
  );
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" size="sm" variant="outline">
          <SlidersHorizontal className="me-2 h-4 w-4" aria-hidden="true" />
          {t("تنظیمات مجله")}
        </Button>
      </DialogTrigger>

      <DialogContent dir={dir} className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("تنظیمات مجله")}</DialogTitle>
          <DialogDescription>{post.title}</DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4" noValidate>
          <input type="hidden" name="id" value={post.id} />

          <ImageField
            name="coverImage"
            defaultValue={post.coverImage}
            folderSlug="blog"
            configured={configured}
            label={t("تصویر مقاله")}
            library={library}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={t("ترتیب نمایش")}
              htmlFor={`magazine-order-${post.id}`}
              hint={t("عدد کمتر، جلوتر نمایش داده می‌شود.")}
            >
              <Input
                id={`magazine-order-${post.id}`}
                name="homeOrder"
                type="number"
                min={0}
                max={9999}
                defaultValue={post.homeOrder}
              />
            </Field>

            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="showOnHome"
                  defaultChecked={post.showOnHome}
                  className="h-4 w-4 rounded border-input"
                />
                {t("نمایش در صفحه اصلی")}
              </label>
            </div>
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
