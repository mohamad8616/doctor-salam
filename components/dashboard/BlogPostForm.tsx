"use client";

import { Loader2, Save } from "lucide-react";
import { useActionState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { IDLE_FORM_STATE, type FormState } from "@/lib/form-state";
import { ImageField } from "./ImageField";

export type BlogFormValues = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  readingMinutes: number;
  categoryId: string | null;
  doctorId: string;
  published: boolean;
};

export const BlogPostForm = ({
  action,
  categories,
  doctors,
  post,
  configured,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  categories: { id: string; name: string }[];
  doctors: { id: string; name: string; specialty: string }[];
  post?: BlogFormValues;
  configured: boolean;
}) => {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState(action, IDLE_FORM_STATE);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {post && <input type="hidden" name="id" value={post.id} />}

      <div className="grid gap-4 md:grid-cols-2">
        <Field label={t("عنوان مقاله")} htmlFor="title" error={state.fieldErrors?.title}>
          <Input
            id="title"
            name="title"
            defaultValue={post?.title}
            placeholder={t("مثلا راهنمای خواب سالم")}
            required
          />
        </Field>

        <Field
          label={t("نشانی یکتا (اختیاری)")}
          htmlFor="slug"
          error={state.fieldErrors?.slug}
        >
          <Input
            id="slug"
            name="slug"
            defaultValue={post?.slug}
            placeholder={t("خودکار از عنوان ساخته می‌شود")}
            dir="ltr"
          />
        </Field>

        <Field label={t("دسته‌بندی سلامت")} htmlFor="categoryId" error={state.fieldErrors?.categoryId}>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={post?.categoryId ?? ""}
            required
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="" disabled>
              {t("یک دسته‌بندی انتخاب کنید")}
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {t(category.name)}
              </option>
            ))}
          </select>
        </Field>

        <Field label={t("نویسنده")} htmlFor="doctorId" error={state.fieldErrors?.doctorId}>
          <select
            id="doctorId"
            name="doctorId"
            defaultValue={post?.doctorId ?? ""}
            required
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="" disabled>
              {t("یک پزشک انتخاب کنید")}
            </option>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.name} — {doctor.specialty}
              </option>
            ))}
          </select>
        </Field>

        <Field
          label={t("زمان مطالعه (دقیقه)")}
          htmlFor="readingMinutes"
          error={state.fieldErrors?.readingMinutes}
        >
          <Input
            id="readingMinutes"
            name="readingMinutes"
            type="number"
            min={1}
            max={60}
            defaultValue={post?.readingMinutes ?? 5}
          />
        </Field>

        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="published"
              defaultChecked={post?.published ?? true}
              className="h-4 w-4 rounded border-input"
            />
            {t("منتشر شده")}
          </label>
        </div>
      </div>

      <Field
        label={t("خلاصه مقاله")}
        htmlFor="excerpt"
        error={state.fieldErrors?.excerpt}
      >
        <Textarea
          id="excerpt"
          name="excerpt"
          defaultValue={post?.excerpt ?? ""}
          rows={2}
          placeholder={t("یک یا دو جمله که در کارت مقاله دیده می‌شود")}
        />
      </Field>

      <ImageField
        name="coverImage"
        defaultValue={post?.coverImage}
        folderSlug="blog"
        configured={configured}
        label={t("تصویر کاور (اختیاری)")}
      />

      <Field label={t("متن مقاله")} htmlFor="content" error={state.fieldErrors?.content}>
        <Textarea
          id="content"
          name="content"
          defaultValue={post?.content}
          rows={14}
          required
          placeholder={t(
            "هر پاراگراف را با یک خط خالی جدا کنید. برای تیتر بخش‌ها از «## » در ابتدای خط استفاده کنید."
          )}
        />
      </Field>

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
          <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Save className="me-2 h-4 w-4" aria-hidden="true" />
        )}
        {post ? t("ذخیره تغییرات") : t("ساخت مقاله")}
      </Button>
    </form>
  );
};
