"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "./auth";
import { getSession } from "./actions";
import { prisma } from "@/prisma/prisma";
import { resolveAuthError } from "./auth-errors";
import {
  fieldErrorsOf,
  failure,
  optionalText,
  success,
  type FormState,
} from "./form-state";
import { VALIDATION_ERROR_MESSAGE } from "./auth-errors";
import { categorySchema, createDoctorSchema } from "./validations";

const VALIDATION_MESSAGE = VALIDATION_ERROR_MESSAGE;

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
  const admin = await requireAdmin();
  if (admin.error) return failure(admin.error);

  const userId = optionalText(formData.get("userId"));
  const categoryId = optionalText(formData.get("categoryId"));

  if (!userId) return failure("کاربر انتخاب‌شده معتبر نیست.");
  if (!categoryId) {
    return failure("برای ارتقا، دسته‌بندی تخصص را انتخاب کنید.", {
      categoryId: "دسته‌بندی تخصص را انتخاب کنید",
    });
  }

  const [user, category] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.category.findUnique({ where: { id: categoryId } }),
  ]);

  if (!user) return failure("کاربری با این شناسه پیدا نشد.");
  if (!category) {
    return failure("دسته‌بندی انتخاب‌شده پیدا نشد.", {
      categoryId: "دسته‌بندی انتخاب‌شده پیدا نشد",
    });
  }
  if (user.role === "ADMIN") {
    return failure("حساب مدیر سیستم را نمی‌توان به پزشک تبدیل کرد.");
  }
  if (user.role === "DOCTOR") {
    return failure("این کاربر از قبل پزشک است.");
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
    return failure("ارتقای کاربر به پزشک انجام نشد. دوباره تلاش کنید.");
  }

  refreshAdminPages();
  revalidatePath("/doctor/dashboard");
  return success(`${user.name} به پزشک ارتقا یافت.`);
};

// ADMIN - CREATE A DOCTOR MANUALLY (account + profile)
export const addDoctor = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const admin = await requireAdmin();
  if (admin.error) return failure(admin.error);

  const raw = Object.fromEntries(formData);
  const parsed = createDoctorSchema.safeParse({
    ...raw,
    licenseId: optionalText(formData.get("licenseId")),
    categoryId: optionalText(formData.get("categoryId")),
  });

  if (!parsed.success) {
    return failure(VALIDATION_MESSAGE, fieldErrorsOf(parsed.error.issues));
  }

  const { name, email, password, specialty, licenseId, categoryId } = parsed.data;

  const category = categoryId
    ? await prisma.category.findUnique({ where: { id: categoryId } })
    : null;
  if (categoryId && !category) {
    return failure("دسته‌بندی انتخاب‌شده پیدا نشد.", {
      categoryId: "دسته‌بندی انتخاب‌شده پیدا نشد",
    });
  }

  const existing = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  if (existing) {
    return failure("این ایمیل قبلا ثبت شده است. ایمیل دیگری انتخاب کنید.", {
      email: "این ایمیل قبلا ثبت شده است",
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
    return failure(message, field ? { [field]: message } : undefined);
  }

  refreshAdminPages();
  return success(`پزشک ${name.trim()} با موفقیت اضافه شد.`);
};

// ADMIN - CATEGORIES
export const createCategory = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const admin = await requireAdmin();
  if (admin.error) return failure(admin.error);

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    description: optionalText(formData.get("description")),
  });
  if (!parsed.success) {
    return failure(VALIDATION_MESSAGE, fieldErrorsOf(parsed.error.issues));
  }

  const name = parsed.data.name.trim();
  const existing = await prisma.category.findUnique({ where: { name } });
  if (existing) {
    return failure("دسته‌بندی با این نام از قبل وجود دارد.", {
      name: "این نام قبلا ثبت شده است",
    });
  }

  try {
    await prisma.category.create({
      data: { name, description: parsed.data.description },
    });
  } catch (error) {
    console.error("Create category failed:", error);
    return failure("ساخت دسته‌بندی انجام نشد. دوباره تلاش کنید.");
  }

  refreshAdminPages();
  revalidatePath("/find");
  return success(`دسته‌بندی «${name}» ساخته شد.`);
};

export const deleteCategory = async (categoryId: string): Promise<FormState> => {
  const admin = await requireAdmin();
  if (admin.error) return failure(admin.error);

  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    include: { _count: { select: { doctors: true } } },
  });
  if (!category) return failure("این دسته‌بندی پیدا نشد.");

  try {
    // Doctors keep their account and specialty text; only the link is removed.
    await prisma.category.delete({ where: { id: category.id } });
  } catch (error) {
    console.error("Delete category failed:", error);
    return failure("حذف دسته‌بندی انجام نشد. دوباره تلاش کنید.");
  }

  refreshAdminPages();
  revalidatePath("/find");
  return success(
    category._count.doctors > 0
      ? `دسته‌بندی «${category.name}» حذف شد؛ ${category._count.doctors} پزشک بدون دسته‌بندی ماند.`
      : `دسته‌بندی «${category.name}» حذف شد.`
  );
};
