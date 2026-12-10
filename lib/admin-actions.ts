"use server";

import { headers } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import { auth } from "./auth";
import { getSession } from "./actions";
import { prisma } from "@/prisma/prisma";
import { resolveAuthError } from "./auth-errors";
import { CACHE_TAGS } from "./cache";
import {
  fieldErrorsOf,
  failure,
  optionalText,
  success,
  type FormState,
} from "./form-state";
import { VALIDATION_ERROR_MESSAGE } from "./auth-errors";
import { getTranslator } from "./i18n/server";
import { slugify } from "./slug";
import { isSpecialtyIcon } from "./specialty-icons";
import { isSpecialtyTint } from "./specialty-tints";
import { categorySchema, createDoctorSchema } from "./validations";

/** Every admin action starts here: no session or wrong role is refused. */
const requireAdmin = async () => {
  const session = await getSession();
  if (!session?.session) {
    return { error: "برای انجام این کار ابتدا وارد حساب خود شوید." };
  }
  if (session.role !== "ADMIN") {
    return { error: "این کار فقط برای مدیران سیستم مجاز است." };
  }
  return { userId: session.session.user.id };
};

const refreshAdminPages = () => {
  // Doctors, patients and categories change the home page counters.
  revalidateTag(CACHE_TAGS.stats, "max");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/doctors");
  revalidatePath("/admin/patients");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/appointments");
};

// ADMIN - PROMOTE A PATIENT TO DOCTOR
export const promoteToDoctor = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const userId = optionalText(formData.get("userId"));
  const categoryId = optionalText(formData.get("categoryId"));

  if (!userId) return failure(t("کاربر انتخاب‌شده معتبر نیست."));
  if (!categoryId) {
    return failure(t("برای ارتقا، دسته‌بندی تخصص را انتخاب کنید."), {
      categoryId: t("دسته‌بندی تخصص را انتخاب کنید"),
    });
  }

  const [user, category] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.category.findUnique({ where: { id: categoryId } }),
  ]);

  if (!user) return failure(t("کاربری با این شناسه پیدا نشد."));
  if (!category) {
    return failure(t("دسته‌بندی انتخاب‌شده پیدا نشد."), {
      categoryId: t("دسته‌بندی انتخاب‌شده پیدا نشد"),
    });
  }
  if (user.role === "ADMIN") {
    return failure(t("حساب مدیر سیستم را نمی‌توان به پزشک تبدیل کرد."));
  }
  if (user.role === "DOCTOR") {
    return failure(t("این کاربر از قبل پزشک است."));
  }

  try {
    await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { role: "DOCTOR" } }),
      prisma.doctorProfile.upsert({
        where: { userId: user.id },
        update: { specialty: category.name, categoryId: category.id },
        create: {
          userId: user.id,
          specialty: category.name,
          categoryId: category.id,
          verified: true,
        },
      }),
    ]);
  } catch (error) {
    console.error("Promote to doctor failed:", error);
    return failure(t("ارتقای کاربر به پزشک انجام نشد. دوباره تلاش کنید."));
  }

  refreshAdminPages();
  revalidatePath("/doctor/dashboard");
  return success(t("{name} به پزشک ارتقا یافت.", { name: user.name }));
};

// ADMIN - CREATE A DOCTOR MANUALLY (account + profile)
export const addDoctor = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const raw = Object.fromEntries(formData);
  const parsed = createDoctorSchema.safeParse({
    ...raw,
    licenseId: optionalText(formData.get("licenseId")),
    categoryId: optionalText(formData.get("categoryId")),
  });

  if (!parsed.success) {
    return failure(t(VALIDATION_ERROR_MESSAGE), fieldErrorsOf(parsed.error.issues, t));
  }

  const { name, email, password, specialty, licenseId, categoryId } = parsed.data;

  const category = categoryId
    ? await prisma.category.findUnique({ where: { id: categoryId } })
    : null;
  if (categoryId && !category) {
    return failure(t("دسته‌بندی انتخاب‌شده پیدا نشد."), {
      categoryId: t("دسته‌بندی انتخاب‌شده پیدا نشد"),
    });
  }

  const existing = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  if (existing) {
    return failure(t("این ایمیل قبلا ثبت شده است. ایمیل دیگری انتخاب کنید."), {
      email: t("این ایمیل قبلا ثبت شده است"),
    });
  }

  let createdUserId: string | null = null;
  try {
    const created = await auth.api.createUser({
      body: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        // The plugin's role type is inferred from its defaults; `data` is
        // spread last, so this sets the real database role to DOCTOR.
        data: { role: "DOCTOR" },
      },
      headers: await headers(),
    });
    createdUserId = created.user.id;

    await prisma.doctorProfile.create({
      data: {
        userId: createdUserId,
        specialty: specialty.trim(),
        licenseId,
        categoryId: category?.id,
        verified: true,
      },
    });
  } catch (error) {
    console.error("Create doctor failed:", error);
    // Do not leave a half-created doctor account behind.
    if (createdUserId) {
      await prisma.user.delete({ where: { id: createdUserId } }).catch(() => {});
    }
    const { message, field } = resolveAuthError(error);
    return failure(t(message), field ? { [field]: t(message) } : undefined);
  }

  refreshAdminPages();
  return success(t("پزشک {name} با موفقیت اضافه شد.", { name: name.trim() }));
};

// ADMIN - CATEGORIES
/** Icon, tint, row order and home-page visibility shared by both forms. */
const categoryStyle = (formData: FormData) => {
  const icon = optionalText(formData.get("icon"));
  const tint = optionalText(formData.get("tint"));
  const position = Number.parseInt(String(formData.get("position") ?? ""), 10);

  return {
    icon: icon && isSpecialtyIcon(icon) ? icon : null,
    tint: tint && isSpecialtyTint(tint) ? tint : null,
    position: Number.isFinite(position)
      ? Math.min(Math.max(position, 0), 9999)
      : 0,
    showOnHome: formData.get("showOnHome") === "on",
  };
};

export const createCategory = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    description: optionalText(formData.get("description")),
  });
  if (!parsed.success) {
    return failure(t(VALIDATION_ERROR_MESSAGE), fieldErrorsOf(parsed.error.issues, t));
  }

  const name = parsed.data.name.trim();
  const existing = await prisma.category.findUnique({ where: { name } });
  if (existing) {
    return failure(t("دسته‌بندی با این نام از قبل وجود دارد."), {
      name: t("این نام قبلا ثبت شده است"),
    });
  }

  // The slug is the public URL segment, so it has to be unique as well.
  const base = slugify(name) || "category";
  let slug = base;
  const slugTaken = await prisma.category.findUnique({ where: { slug } });
  if (slugTaken) slug = `${base}-${Date.now().toString(36)}`;

  try {
    await prisma.category.create({
      data: {
        name,
        slug,
        description: parsed.data.description,
        ...categoryStyle(formData),
      },
    });
  } catch (error) {
    console.error("Create category failed:", error);
    return failure(t("ساخت دسته‌بندی انجام نشد. دوباره تلاش کنید."));
  }

  refreshAdminPages();
  revalidatePath("/");
  revalidatePath("/find");
  revalidatePath("/specialties");
  revalidateTag(CACHE_TAGS.specialties, "max");
  return success(t("دسته‌بندی «{name}» ساخته شد.", { name }));
};

export const updateCategory = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    description: optionalText(formData.get("description")),
  });
  if (!parsed.success) {
    return failure(t(VALIDATION_ERROR_MESSAGE), fieldErrorsOf(parsed.error.issues, t));
  }

  const id = String(formData.get("id") ?? "");
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) return failure(t("این دسته‌بندی پیدا نشد."));

  const name = parsed.data.name.trim();
  const clash = await prisma.category.findFirst({
    where: { name, id: { not: category.id } },
  });
  if (clash) {
    return failure(t("دسته‌بندی با این نام از قبل وجود دارد."), {
      name: t("این نام قبلا ثبت شده است"),
    });
  }

  try {
    await prisma.category.update({
      where: { id: category.id },
      data: {
        name,
        description: parsed.data.description,
        // The slug is a public URL, so a rename keeps the old one; only a row
        // that has never had a slug gets one now.
        slug: category.slug ?? (slugify(name) || "category"),
        ...categoryStyle(formData),
      },
    });
  } catch (error) {
    console.error("Update category failed:", error);
    return failure(t("ذخیره تغییرات دسته‌بندی انجام نشد. دوباره تلاش کنید."));
  }

  refreshAdminPages();
  revalidatePath("/");
  revalidatePath("/find");
  revalidatePath("/specialties");
  revalidateTag(CACHE_TAGS.specialties, "max");
  if (category.slug) revalidatePath(`/specialties/${category.slug}`);
  return success(t("دسته‌بندی «{name}» به‌روزرسانی شد.", { name }));
};

export const deleteCategory = async (categoryId: string): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    include: { _count: { select: { doctors: true } } },
  });
  if (!category) return failure(t("این دسته‌بندی پیدا نشد."));

  try {
    // Doctors keep their account and specialty text; only the link is removed.
    await prisma.category.delete({ where: { id: category.id } });
  } catch (error) {
    console.error("Delete category failed:", error);
    return failure(t("حذف دسته‌بندی انجام نشد. دوباره تلاش کنید."));
  }

  refreshAdminPages();
  revalidatePath("/");
  revalidatePath("/find");
  revalidatePath("/specialties");
  revalidateTag(CACHE_TAGS.specialties, "max");
  return success(
    category._count.doctors > 0
      ? t("دسته‌بندی «{name}» حذف شد؛ {count} پزشک بدون دسته‌بندی ماند.", {
          name: category.name,
          count: category._count.doctors,
        })
      : t("دسته‌بندی «{name}» حذف شد.", { name: category.name })
  );
};
