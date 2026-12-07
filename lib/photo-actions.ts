"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/prisma/prisma";
import { requireAdmin } from "./admin-guard";
import { failure, optionalText, success, type FormState } from "./form-state";
import { getTranslator } from "./i18n/server";
import { isSafeImageUrl } from "./media";

const refreshPhotos = () => {
  revalidatePath("/find");
  revalidatePath("/specialties");
  revalidatePath("/blog");
  revalidatePath("/admin/doctors");
  revalidatePath("/admin/patients");
  revalidatePath("/admin/facilities");
  revalidatePath("/", "layout");
};

const imageError = (t: (key: string) => string) =>
  failure(t("نشانی تصویر باید یک لینک https معتبر باشد."), {
    image: t("نشانی تصویر معتبر نیست"),
  });

export const updateUserImage = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const userId = optionalText(formData.get("userId"));
  if (!userId) return failure(t("کاربر انتخاب‌شده معتبر نیست."));

  const raw = optionalText(formData.get("image")) ?? null;
  if (raw && !isSafeImageUrl(raw)) return imageError(t);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true },
  });
  if (!user) return failure(t("کاربری با این شناسه پیدا نشد."));

  try {
    await prisma.user.update({ where: { id: userId }, data: { image: raw } });
  } catch (error) {
    console.error("Update user image failed:", error);
    return failure(t("ذخیره تصویر انجام نشد. دوباره تلاش کنید."));
  }

  refreshPhotos();
  return success(
    raw
      ? t("تصویر پروفایل {name} ذخیره شد.", { name: user.name })
      : t("تصویر پروفایل {name} برداشته شد.", { name: user.name })
  );
};

export const updateFacilityImage = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const facilityId = optionalText(formData.get("facilityId"));
  if (!facilityId) return failure(t("مرکز درمانی انتخاب‌شده معتبر نیست."));

  const raw = optionalText(formData.get("image")) ?? null;
  if (raw && !isSafeImageUrl(raw)) return imageError(t);

  const facility = await prisma.facility.findUnique({
    where: { id: facilityId },
    select: { name: true },
  });
  if (!facility) return failure(t("مرکز درمانی پیدا نشد."));

  try {
    await prisma.facility.update({
      where: { id: facilityId },
      data: { image: raw },
    });
  } catch (error) {
    console.error("Update facility image failed:", error);
    return failure(t("ذخیره تصویر انجام نشد. دوباره تلاش کنید."));
  }

  refreshPhotos();
  return success(t("تصویر {name} ذخیره شد.", { name: facility.name }));
};
