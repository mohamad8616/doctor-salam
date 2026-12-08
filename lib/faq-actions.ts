"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/prisma/prisma";
import { requireAdmin } from "./admin-guard";
import {
  failure,
  fieldErrorsOf,
  optionalText,
  success,
  type FormState,
} from "./form-state";
import { getTranslator } from "./i18n/server";

const FAQ_AUDIENCES = ["PATIENT", "DOCTOR", "GENERAL"] as const;

const faqSchema = z.object({
  question: z
    .string()
    .trim()
    .min(5, "پرسش باید حداقل ۵ نویسه باشد.")
    .max(200, "پرسش حداکثر ۲۰۰ نویسه است."),
  answer: z
    .string()
    .trim()
    .min(10, "پاسخ باید حداقل ۱۰ نویسه باشد.")
    .max(2000, "پاسخ حداکثر ۲۰۰۰ نویسه است."),
  audience: z.enum(FAQ_AUDIENCES),
});

const parse = (formData: FormData) =>
  faqSchema.safeParse({
    question: formData.get("question"),
    answer: formData.get("answer"),
    audience: formData.get("audience") || "PATIENT",
  });

const positionOf = (formData: FormData) => {
  const value = Number.parseInt(String(formData.get("position") ?? ""), 10);
  return Number.isFinite(value) ? Math.min(Math.max(value, 0), 9999) : 0;
};

const refreshFaqs = () => {
  revalidatePath("/");
  revalidatePath("/admin/faqs");
};

export const createFaq = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const parsed = parse(formData);
  if (!parsed.success) {
    return failure(
      t("اطلاعات پرسش کامل نیست."),
      fieldErrorsOf(parsed.error.issues, t)
    );
  }

  const data = parsed.data;
  const existing = await prisma.faq.findUnique({
    where: { question: data.question },
  });
  if (existing) {
    return failure(t("این پرسش قبلا ثبت شده است."), {
      question: t("این پرسش قبلا ثبت شده است."),
    });
  }

  try {
    await prisma.faq.create({
      data: {
        question: data.question,
        answer: data.answer,
        audience: data.audience,
        position: positionOf(formData),
        published: formData.get("published") === "on",
      },
    });
  } catch (error) {
    console.error("Create faq failed:", error);
    return failure(t("ساخت پرسش انجام نشد. دوباره تلاش کنید."));
  }

  refreshFaqs();
  return success(t("پرسش «{question}» ساخته شد.", { question: data.question }));
};

export const updateFaq = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const id = optionalText(formData.get("id"));
  if (!id) return failure(t("پرسش انتخاب‌شده معتبر نیست."));

  const existing = await prisma.faq.findUnique({ where: { id } });
  if (!existing) return failure(t("این پرسش پیدا نشد."));

  const parsed = parse(formData);
  if (!parsed.success) {
    return failure(
      t("اطلاعات پرسش کامل نیست."),
      fieldErrorsOf(parsed.error.issues, t)
    );
  }

  const data = parsed.data;
  const clash = await prisma.faq.findFirst({
    where: { question: data.question, id: { not: existing.id } },
  });
  if (clash) {
    return failure(t("این پرسش قبلا ثبت شده است."), {
      question: t("این پرسش قبلا ثبت شده است."),
    });
  }

  try {
    await prisma.faq.update({
      where: { id: existing.id },
      data: {
        question: data.question,
        answer: data.answer,
        audience: data.audience,
        position: positionOf(formData),
        published: formData.get("published") === "on",
      },
    });
  } catch (error) {
    console.error("Update faq failed:", error);
    return failure(t("ذخیره پرسش انجام نشد. دوباره تلاش کنید."));
  }

  refreshFaqs();
  return success(t("پرسش «{question}» به‌روزرسانی شد.", { question: data.question }));
};

export const deleteFaq = async (id: string): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const faq = await prisma.faq.findUnique({ where: { id } });
  if (!faq) return failure(t("این پرسش پیدا نشد."));

  try {
    await prisma.faq.delete({ where: { id: faq.id } });
  } catch (error) {
    console.error("Delete faq failed:", error);
    return failure(t("حذف پرسش انجام نشد. دوباره تلاش کنید."));
  }

  refreshFaqs();
  return success(t("پرسش «{question}» حذف شد.", { question: faq.question }));
};
