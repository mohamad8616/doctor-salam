"use client";

import { Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { useActionState, useId, useRef, useState, useTransition } from "react";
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
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { createFaq, deleteFaq, updateFaq } from "@/lib/faq-actions";
import { IDLE_FORM_STATE } from "@/lib/form-state";

export type FaqValues = {
  id: string;
  question: string;
  answer: string;
  questionEn: string | null;
  answerEn: string | null;
  questionCkb: string | null;
  answerCkb: string | null;
  audience: "PATIENT" | "DOCTOR" | "GENERAL";
  position: number;
  published: boolean;
};

/** One question and its answer per site language; the field names match the
 * server schema (`question`, `questionEn`, `questionCkb`, …). */
const LANGUAGES = [
  { suffix: "", label: "فارسی", dir: "rtl" },
  { suffix: "En", label: "انگلیسی", dir: "ltr" },
  { suffix: "Ckb", label: "کردی", dir: "rtl" },
] as const;

/** Question, answer, audience, order and visibility — shared by both forms. */
const FaqFields = ({
  faq,
  errors,
}: {
  faq?: FaqValues;
  errors?: Record<string, string>;
}) => {
  const { t } = useI18n();
  const prefix = useId();

  return (
    <>
      {LANGUAGES.map((language) => {
        const suffix = language.suffix;
        const questionName = `question${suffix}`;
        const answerName = `answer${suffix}`;
        return (
          <fieldset
            key={language.label}
            className="space-y-4 rounded-lg border p-4"
          >
            <legend className="px-1 text-sm font-semibold">
              {t(language.label)}
            </legend>

            <Field
              label={t("پرسش")}
              htmlFor={`${prefix}-${questionName}`}
              error={errors?.[questionName]}
            >
              <Input
                id={`${prefix}-${questionName}`}
                name={questionName}
                dir={language.dir}
                defaultValue={
                  (faq?.[questionName as keyof FaqValues] as string | null) ??
                  ""
                }
                placeholder={t("مثلا چگونه نوبت بگیرم؟")}
                required
              />
            </Field>

            <Field
              label={t("پاسخ")}
              htmlFor={`${prefix}-${answerName}`}
              error={errors?.[answerName]}
            >
              <Textarea
                id={`${prefix}-${answerName}`}
                name={answerName}
                dir={language.dir}
                defaultValue={
                  (faq?.[answerName as keyof FaqValues] as string | null) ?? ""
                }
                rows={4}
                required
                placeholder={t("پاسخ کوتاه و روشن برای این پرسش")}
              />
            </Field>
          </fieldset>
        );
      })}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("مخاطب")} htmlFor={`${prefix}-audience`}>
          <NativeSelect
            id={`${prefix}-audience`}
            name="audience"
            defaultValue={faq?.audience ?? "PATIENT"}
          >
            <option value="PATIENT">{t("بیماران")}</option>
            <option value="DOCTOR">{t("پزشکان")}</option>
            <option value="GENERAL">{t("عمومی")}</option>
          </NativeSelect>
        </Field>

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
            defaultValue={faq?.position ?? 0}
          />
        </Field>
      </div>

      <div className="pb-1">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="published"
            defaultChecked={faq?.published ?? true}
            className="h-4 w-4 rounded border-input"
          />
          {t("منتشر شده")}
        </label>
      </div>
    </>
  );
};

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

/** The create form at the top of the admin screen. */
export const FaqCreateForm = () => {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState(createFaq, IDLE_FORM_STATE);
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form ref={formRef} action={formAction} className="space-y-4" noValidate>
      <FaqFields errors={state.fieldErrors} />

      <FormMessage state={state} />

      <Button type="submit" disabled={pending}>
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Plus className="h-4 w-4" aria-hidden="true" />
        )}
        {t("افزودن پرسش")}
      </Button>
    </form>
  );
};

/** Per-row editor for an existing question. */
export const FaqEditDialog = ({ faq }: { faq: FaqValues }) => {
  const { t, dir } = useI18n();
  const [state, formAction, pending] = useActionState(updateFaq, IDLE_FORM_STATE);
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
          <DialogTitle>{t("ویرایش پرسش")}</DialogTitle>
          <DialogDescription>{faq.question}</DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4" noValidate>
          <input type="hidden" name="id" value={faq.id} />
          <FaqFields faq={faq} errors={state.fieldErrors} />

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

export const DeleteFaqButton = ({ id, question }: { id: string; question: string }) => {
  const { t } = useI18n();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  const handleDelete = () => {
    if (!window.confirm(t("پرسش «{question}» حذف شود؟", { question }))) return;
    setError(undefined);
    startTransition(async () => {
      const result = await deleteFaq(id);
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
