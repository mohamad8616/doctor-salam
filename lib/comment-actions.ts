"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "./actions";
import { prisma } from "@/prisma/prisma";
import { failure, fieldErrorsOf, success, type FormState } from "./form-state";
import { VALIDATION_ERROR_MESSAGE } from "./auth-errors";
import { getTranslator } from "./i18n/server";
import { commentSchema } from "./validations";

/**
 * Adds a public comment (name + 1–5 stars + text) to an article, a doctor or a
 * facility. Signed-in visitors comment under their account, guests just leave a
 * name; either way `authorName` is stored so the listing never needs a join.
 */
export const addComment = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();

  const parsed = commentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return failure(
      t(VALIDATION_ERROR_MESSAGE),
      fieldErrorsOf(parsed.error.issues, t)
    );
  }

  const { authorName, body, rating, blogId, doctorId, facilityId, path } =
    parsed.data;

  const targets = [blogId, doctorId, facilityId].filter(Boolean);
  if (targets.length !== 1) {
    return failure(t("نظر برای این صفحه ثبت نمی‌شود."));
  }

  // The target has to exist, otherwise the foreign key would fail anyway.
  const exists = blogId
    ? await prisma.blog.count({ where: { id: blogId, published: true } })
    : doctorId
      ? await prisma.doctorProfile.count({ where: { id: doctorId } })
      : await prisma.facility.count({ where: { id: facilityId } });

  if (exists === 0) {
    return failure(t("نظر برای این صفحه ثبت نمی‌شود."));
  }

  const session = await getSession();
  const user = session?.session.user;

  try {
    await prisma.comment.create({
      data: {
        body,
        rating,
        // A signed-in comment always shows the account's name.
        authorName: user?.name ?? authorName,
        authorId: user?.id ?? null,
        blogId: blogId ?? null,
        doctorId: doctorId ?? null,
        facilityId: facilityId ?? null,
      },
    });
  } catch (error) {
    console.error("Add comment failed:", error);
    return failure(t("ثبت نظر انجام نشد. دوباره تلاش کنید."));
  }

  // Re-render the page the comment was left on so it shows up immediately.
  revalidatePath(path && path.startsWith("/") ? path : "/");

  return success(t("نظر شما ثبت شد. ممنون از بازخوردتان!"));
};
