"use client";

import { Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { useActionState, useId, useState, useTransition } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { ImageField } from "@/components/dashboard/ImageField";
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
import {
  createAboutSection,
  deleteAboutSection,
  updateAboutPage,
  updateAboutSection,
} from "@/lib/about-actions";
import { IDLE_FORM_STATE } from "@/lib/form-state";

export type AboutSectionValues = {
  id: string;
  eyebrow: string | null;
  heading: string;
  body: string;
  image: string | null;
  position: number;
  published: boolean;
};

type LibraryItem = { id: string; url: string; name: string };

const FormMessage = ({ state }: { state: { status: string; message?: string } }) =>
  state.status === "idle" || !state.message ? null : (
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
  );

/** Hero copy of /about: the page title and the line under it. */
export const AboutSettingsForm = ({
  title,
  subtitle,
}: {
  title?: string;
  subtitle?: string | null;
}) => {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState(
    updateAboutPage,
    IDLE_FORM_STATE
  );
  const prefix = useId();

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <Field
        label={t("عنوان صفحه")}
        htmlFor={`${prefix}-title`}
        error={state.fieldErrors?.title}
      >
        <Input
          id={`${prefix}-title`}
          name="title"
          defaultValue={title ?? ""}
          placeholder={t("درباره ما")}
          required
        />
      </Field>

      <Field
        label={t("زیرعنوان صفحه")}
        htmlFor={`${prefix}-subtitle`}
        error={state.fieldErrors?.subtitle}
      >
        <Input
          id={`${prefix}-subtitle`}
          name="subtitle"
          defaultValue={subtitle ?? ""}
          placeholder={t("یک جمله کوتاه زیر عنوان صفحه")}
        />
      </Field>

      <FormMessage state={state} />

      <Button type="submit" disabled={pending}>
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Save className="h-4 w-4" aria-hidden="true" />
        )}
        {t("ذخیره تغییرات")}
      </Button>
    </form>
  );
};

/** Heading, text, photo, order and visibility of one zigzag band. */
const AboutSectionFields = ({
  section,
  library,
  configured,
  errors,
}: {
  section?: AboutSectionValues;
  library: LibraryItem[];
  configured: boolean;
  errors?: Record<string, string>;
}) => {
  const { t } = useI18n();
  const prefix = useId();

  return (
    <>
      <Field
        label={t("برچسب کوچک")}
        htmlFor={`${prefix}-eyebrow`}
        error={errors?.eyebrow}
        hint={t("بالای عنوان، مثلا «درباره سیستم».")}
      >
        <Input
          id={`${prefix}-eyebrow`}
          name="eyebrow"
          defaultValue={section?.eyebrow ?? ""}
          placeholder={t("درباره سیستم")}
        />
      </Field>

      <Field
        label={t("عنوان بخش")}
        htmlFor={`${prefix}-heading`}
        error={errors?.heading}
      >
        <Input
          id={`${prefix}-heading`}
          name="heading"
          defaultValue={section?.heading}
          placeholder={t("چه چیزی را در این بخش معرفی می‌کنید؟")}
          required
        />
      </Field>

      <Field
        label={t("متن بخش")}
        htmlFor={`${prefix}-body`}
        error={errors?.body}
      >
        <Textarea
          id={`${prefix}-body`}
          name="body"
          defaultValue={section?.body}
          rows={5}
          required
          placeholder={t("متن این بخش از صفحه درباره ما")}
        />
      </Field>

      <Field label={t("تصویر بخش")} error={errors?.image}>
        <ImageField
          name="image"
          defaultValue={section?.image}
          folderSlug="general"
          configured={configured}
          library={library}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label={t("ترتیب نمایش")}
          htmlFor={`${prefix}-position`}
          hint={t("عدد کمتر، جلوتر نمایش داده می‌شود.")}
        >
          <Input
            id={`${prefix}-position`}
            name="position"
            type="number"
            min={0}
            max={9999}
            defaultValue={section?.position ?? 0}
          />
        </Field>

        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="published"
              defaultChecked={section?.published ?? true}
              className="h-4 w-4 rounded border-input"
            />
            {t("منتشر شده")}
          </label>
        </div>
      </div>
    </>
  );
};

export const AboutSectionCreateForm = ({
  library,
  configured,
}: {
  library: LibraryItem[];
  configured: boolean;
}) => {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState(
    createAboutSection,
    IDLE_FORM_STATE
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <AboutSectionFields
        library={library}
        configured={configured}
        errors={state.fieldErrors}
      />

      <FormMessage state={state} />

      <Button type="submit" disabled={pending}>
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Plus className="h-4 w-4" aria-hidden="true" />
        )}
        {t("افزودن بخش")}
      </Button>
    </form>
  );
};

export const AboutSectionEditDialog = ({
  section,
  library,
  configured,
}: {
  section: AboutSectionValues;
  library: LibraryItem[];
  configured: boolean;
}) => {
  const { t, dir } = useI18n();
  const [state, formAction, pending] = useActionState(
    updateAboutSection,
    IDLE_FORM_STATE
  );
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
          <DialogTitle>{t("ویرایش بخش")}</DialogTitle>
          <DialogDescription>{section.heading}</DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4" noValidate>
          <input type="hidden" name="id" value={section.id} />
          <AboutSectionFields
            section={section}
            library={library}
            configured={configured}
            errors={state.fieldErrors}
          />

          <FormMessage state={state} />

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
};

export const DeleteAboutSectionButton = ({
  id,
  heading,
}: {
  id: string;
  heading: string;
}) => {
  const { t } = useI18n();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  const handleDelete = () => {
    if (!window.confirm(t("بخش «{heading}» حذف شود؟", { heading }))) return;
    setError(undefined);
    startTransition(async () => {
      const result = await deleteAboutSection(id);
      if (result.status === "error") {
        setError(result.message ?? t("حذف انجام نشد."));
      }
    });
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="text-destructive hover:text-destructive"
        onClick={handleDelete}
        disabled={pending}
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        )}
        {t("حذف")}
      </Button>
      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};
