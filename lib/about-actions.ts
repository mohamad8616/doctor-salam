"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/prisma/prisma";
import { ABOUT_PAGE_ID } from "./about";
import { requireAdmin } from "./admin-guard";
import { CACHE_TAGS } from "./cache";
import {
  failure,
  fieldErrorsOf,
  optionalText,
  success,
  type FormState,
} from "./form-state";
import { getTranslator } from "./i18n/server";

const pageSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "عنوان صفحه باید حداقل ۳ نویسه باشد.")
    .max(120, "عنوان صفحه حداکثر ۱۲۰ نویسه است."),
  subtitle: z
    .string()
    .trim()
    .max(200, "زیرعنوان صفحه حداکثر ۲۰۰ نویسه است."),
});

const sectionSchema = z.object({
  eyebrow: z.string().trim().max(80, "برچسب بخش حداکثر ۸۰ نویسه است."),
  heading: z
    .string()
    .trim()
    .min(3, "عنوان بخش باید حداقل ۳ نویسه باشد.")
    .max(120, "عنوان بخش حداکثر ۱۲۰ نویسه است."),
  body: z
    .string()
    .trim()
    .min(10, "متن بخش باید حداقل ۱۰ نویسه باشد.")
    .max(4000, "متن بخش حداکثر ۴۰۰۰ نویسه است."),
  image: z.string().trim().max(500, "نشانی تصویر حداکثر ۵۰۰ نویسه است."),
});

const parseSection = (formData: FormData) =>
  sectionSchema.safeParse({
    eyebrow: formData.get("eyebrow") ?? "",
    heading: formData.get("heading"),
    body: formData.get("body"),
    image: formData.get("image") ?? "",
  });

const positionOf = (formData: FormData) => {
  const value = Number.parseInt(String(formData.get("position") ?? ""), 10);
  return Number.isFinite(value) ? Math.min(Math.max(value, 0), 9999) : 0;
};

const refreshAbout = () => {
  revalidateTag(CACHE_TAGS.about, "max");
  revalidatePath("/about");
  revalidatePath("/admin/about");
};

export const updateAboutPage = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const parsed = pageSchema.safeParse({
    title: formData.get("title"),
    subtitle: formData.get("subtitle") ?? "",
  });
  if (!parsed.success) {
    return failure(
      t("اطلاعات صفحه کامل نیست."),
      fieldErrorsOf(parsed.error.issues, t)
    );
  }

  const { title, subtitle } = parsed.data;

  try {
    await prisma.aboutPage.upsert({
      where: { id: ABOUT_PAGE_ID },
      update: { title, subtitle: subtitle || null },
      create: { id: ABOUT_PAGE_ID, title, subtitle: subtitle || null },
    });
  } catch (error) {
    console.error("Update about page failed:", error);
    return failure(t("ذخیره صفحه انجام نشد. دوباره تلاش کنید."));
  }

  refreshAbout();
  return success(t("صفحه «درباره ما» به‌روزرسانی شد."));
};

export const createAboutSection = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const parsed = parseSection(formData);
  if (!parsed.success) {
    return failure(
      t("اطلاعات بخش کامل نیست."),
      fieldErrorsOf(parsed.error.issues, t)
    );
  }

  const data = parsed.data;

  try {
    await prisma.aboutSection.create({
      data: {
        eyebrow: data.eyebrow || null,
        heading: data.heading,
        body: data.body,
        image: data.image || null,
        position: positionOf(formData),
        published: formData.get("published") === "on",
      },
    });
  } catch (error) {
    console.error("Create about section failed:", error);
    return failure(t("ساخت بخش انجام نشد. دوباره تلاش کنید."));
  }

  refreshAbout();
  return success(t("بخش «{heading}» ساخته شد.", { heading: data.heading }));
};

export const updateAboutSection = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const id = optionalText(formData.get("id"));
  if (!id) return failure(t("بخش انتخاب‌شده معتبر نیست."));

  const existing = await prisma.aboutSection.findUnique({ where: { id } });
  if (!existing) return failure(t("این بخش پیدا نشد."));

  const parsed = parseSection(formData);
  if (!parsed.success) {
    return failure(
      t("اطلاعات بخش کامل نیست."),
      fieldErrorsOf(parsed.error.issues, t)
    );
  }

  const data = parsed.data;

  try {
    await prisma.aboutSection.update({
      where: { id: existing.id },
      data: {
        eyebrow: data.eyebrow || null,
        heading: data.heading,
        body: data.body,
        image: data.image || null,
        position: positionOf(formData),
        published: formData.get("published") === "on",
      },
    });
  } catch (error) {
    console.error("Update about section failed:", error);
    return failure(t("ذخیره بخش انجام نشد. دوباره تلاش کنید."));
  }

  refreshAbout();
  return success(
    t("بخش «{heading}» به‌روزرسانی شد.", { heading: data.heading })
  );
};

export const deleteAboutSection = async (id: string): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const section = await prisma.aboutSection.findUnique({ where: { id } });
  if (!section) return failure(t("این بخش پیدا نشد."));

  try {
    await prisma.aboutSection.delete({ where: { id: section.id } });
  } catch (error) {
    console.error("Delete about section failed:", error);
    return failure(t("حذف بخش انجام نشد. دوباره تلاش کنید."));
  }

  refreshAbout();
  return success(t("بخش «{heading}» حذف شد.", { heading: section.heading }));
};
