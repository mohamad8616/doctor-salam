"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/prisma/prisma";
import { requireAdmin } from "./admin-guard";
import { failure, optionalText, success, type FormState } from "./form-state";
import { getTranslator } from "./i18n/server";
import { normalizeFolderSlug } from "./media";
import { deleteBlobFile } from "./storage";

const refreshMedia = () => {
  revalidatePath("/admin/media");
  revalidatePath("/admin/blog");
};

export const createMediaFolder = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const name = optionalText(formData.get("name"));
  if (!name) {
    return failure(t("نام پوشه را وارد کنید."), { name: t("نام پوشه را وارد کنید.") });
  }

  const slug = normalizeFolderSlug(name);
  const existing = await prisma.mediaFolder.findUnique({ where: { slug } });
  if (existing) {
    return failure(t("پوشه‌ای با این نام از قبل وجود دارد."), {
      name: t("این نام قبلا ثبت شده است"),
    });
  }

  try {
    await prisma.mediaFolder.create({ data: { name, slug } });
  } catch (error) {
    console.error("Create media folder failed:", error);
    return failure(t("ساخت پوشه انجام نشد. دوباره تلاش کنید."));
  }

  refreshMedia();
  return success(t("پوشه «{name}» ساخته شد.", { name }));
};

export const updateMediaAlt = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const id = optionalText(formData.get("id"));
  if (!id) return failure(t("فایل انتخاب‌شده پیدا نشد."));

  const alt = optionalText(formData.get("alt")) ?? null;

  try {
    await prisma.mediaFile.update({ where: { id }, data: { alt } });
  } catch (error) {
    console.error("Update media alt failed:", error);
    return failure(t("ذخیره توضیح تصویر انجام نشد."));
  }

  refreshMedia();
  return success(t("توضیح تصویر ذخیره شد."));
};

export const deleteMediaFile = async (id: string): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const file = await prisma.mediaFile.findUnique({ where: { id } });
  if (!file) return failure(t("فایل انتخاب‌شده پیدا نشد."));

  await deleteBlobFile(file.url);

  try {
    await prisma.mediaFile.delete({ where: { id } });
  } catch (error) {
    console.error("Delete media row failed:", error);
    return failure(t("حذف فایل انجام نشد. دوباره تلاش کنید."));
  }

  refreshMedia();
  return success(t("فایل «{name}» حذف شد.", { name: file.name }));
};
