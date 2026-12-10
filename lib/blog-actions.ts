"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/prisma/prisma";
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
import { isSafeImageUrl } from "./media";
import { nextAvailableSlug, slugify } from "./slug";

const postSchema = z.object({
  title: z.string().trim().min(3, "عنوان مقاله باید حداقل ۳ نویسه باشد."),
  excerpt: z.string().trim().max(320, "خلاصه مقاله طولانی‌تر از حد مجاز است.").optional(),
  content: z.string().trim().min(20, "متن مقاله باید حداقل ۲۰ نویسه باشد."),
  categoryId: z.string().trim().min(1, "دسته‌بندی سلامت را انتخاب کنید."),
  doctorId: z.string().trim().min(1, "نویسنده مقاله را انتخاب کنید."),
  readingMinutes: z.coerce
    .number()
    .int("زمان مطالعه باید عدد صحیح باشد.")
    .min(1, "زمان مطالعه حداقل ۱ دقیقه است.")
    .max(60, "زمان مطالعه حداکثر ۶۰ دقیقه است."),
  coverImage: z.string().trim().optional(),
  slug: z.string().trim().optional(),
});

const refreshBlog = (slug?: string) => {
  // Drop the cached article lists, categories and cards as well.
  revalidateTag(CACHE_TAGS.blog, "max");
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  revalidatePath("/blog/category/[slug]", "page");
  if (slug) revalidatePath(`/blog/${slug}`);
  revalidatePath("/", "layout");
};

/** Slugs must be unique; the admin may type one or let the title decide. */
const resolveSlug = async (title: string, provided?: string, ignoreId?: string) => {
  const base = slugify(provided || title) || "article";
  const rows = await prisma.blog.findMany({
    where: { slug: { startsWith: base }, ...(ignoreId ? { id: { not: ignoreId } } : {}) },
    select: { slug: true },
  });
  return nextAvailableSlug(base, rows.map((row) => row.slug));
};

const parse = (formData: FormData) =>
  postSchema.safeParse({
    title: formData.get("title"),
    excerpt: optionalText(formData.get("excerpt")),
    content: formData.get("content"),
    categoryId: formData.get("categoryId"),
    doctorId: formData.get("doctorId"),
    readingMinutes: formData.get("readingMinutes") || 5,
    coverImage: optionalText(formData.get("coverImage")),
    slug: optionalText(formData.get("slug")),
  });

export const createBlogPost = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const parsed = parse(formData);
  if (!parsed.success) {
    return failure(t("اطلاعات مقاله کامل نیست."), fieldErrorsOf(parsed.error.issues, t));
  }

  const data = parsed.data;
  if (data.coverImage && !isSafeImageUrl(data.coverImage)) {
    return failure(t("نشانی تصویر معتبر نیست"), {
      coverImage: t("نشانی تصویر معتبر نیست"),
    });
  }

  const [category, doctor] = await Promise.all([
    prisma.blogCategory.findUnique({ where: { id: data.categoryId } }),
    prisma.doctorProfile.findUnique({ where: { id: data.doctorId } }),
  ]);
  if (!category) return failure(t("دسته‌بندی انتخاب‌شده پیدا نشد."));
  if (!doctor) return failure(t("نویسنده انتخاب‌شده پیدا نشد."));

  try {
    const slug = await resolveSlug(data.title, data.slug);
    await prisma.blog.create({
      data: {
        title: data.title,
        slug,
        excerpt: data.excerpt ?? null,
        content: data.content,
        coverImage: data.coverImage ?? null,
        readingMinutes: data.readingMinutes,
        categoryId: category.id,
        doctorId: doctor.id,
        published: formData.get("published") === "on",
      },
    });
    refreshBlog(slug);
  } catch (error) {
    console.error("Create blog post failed:", error);
    return failure(t("ساخت مقاله انجام نشد. دوباره تلاش کنید."));
  }

  return success(t("مقاله «{title}» ساخته شد.", { title: data.title }));
};

export const updateBlogPost = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const id = optionalText(formData.get("id"));
  if (!id) return failure(t("مقاله انتخاب‌شده معتبر نیست."));

  const existing = await prisma.blog.findUnique({ where: { id } });
  if (!existing) return failure(t("مقاله پیدا نشد."));

  const parsed = parse(formData);
  if (!parsed.success) {
    return failure(t("اطلاعات مقاله کامل نیست."), fieldErrorsOf(parsed.error.issues, t));
  }

  const data = parsed.data;
  if (data.coverImage && !isSafeImageUrl(data.coverImage)) {
    return failure(t("نشانی تصویر معتبر نیست"), {
      coverImage: t("نشانی تصویر معتبر نیست"),
    });
  }

  const [category, doctor] = await Promise.all([
    prisma.blogCategory.findUnique({ where: { id: data.categoryId } }),
    prisma.doctorProfile.findUnique({ where: { id: data.doctorId } }),
  ]);
  if (!category) return failure(t("دسته‌بندی انتخاب‌شده پیدا نشد."));
  if (!doctor) return failure(t("نویسنده انتخاب‌شده پیدا نشد."));

  try {
    const slug = await resolveSlug(data.title, data.slug, existing.id);
    await prisma.blog.update({
      where: { id: existing.id },
      data: {
        title: data.title,
        slug,
        excerpt: data.excerpt ?? null,
        content: data.content,
        coverImage: data.coverImage ?? null,
        readingMinutes: data.readingMinutes,
        categoryId: category.id,
        doctorId: doctor.id,
        published: formData.get("published") === "on",
      },
    });
    refreshBlog(existing.slug);
    refreshBlog(slug);
  } catch (error) {
    console.error("Update blog post failed:", error);
    return failure(t("ذخیره مقاله انجام نشد. دوباره تلاش کنید."));
  }

  return success(t("مقاله «{title}» ذخیره شد.", { title: data.title }));
};

export const toggleBlogPostPublished = async (
  id: string
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const post = await prisma.blog.findUnique({ where: { id } });
  if (!post) return failure(t("مقاله پیدا نشد."));

  try {
    await prisma.blog.update({
      where: { id },
      data: { published: !post.published },
    });
  } catch (error) {
    console.error("Toggle blog post failed:", error);
    return failure(t("تغییر وضعیت مقاله انجام نشد."));
  }

  refreshBlog(post.slug);
  return success(
    post.published
      ? t("مقاله «{title}» از انتشار خارج شد.", { title: post.title })
      : t("مقاله «{title}» منتشر شد.", { title: post.title })
  );
};

/**
 * Home page magazine row: which article shows there, its order and its photo.
 * Kept separate from the article editor so the row can be curated quickly.
 */
export const updateMagazineSettings = async (
  _prevState: FormState,
  formData: FormData
): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const id = optionalText(formData.get("id"));
  if (!id) return failure(t("مقاله انتخاب‌شده معتبر نیست."));

  const post = await prisma.blog.findUnique({
    where: { id },
    select: { id: true, title: true, slug: true },
  });
  if (!post) return failure(t("مقاله پیدا نشد."));

  const coverImage = optionalText(formData.get("coverImage"));
  if (coverImage && !isSafeImageUrl(coverImage)) {
    return failure(t("نشانی تصویر معتبر نیست"), {
      coverImage: t("نشانی تصویر معتبر نیست"),
    });
  }

  const order = Number.parseInt(String(formData.get("homeOrder") ?? ""), 10);

  try {
    await prisma.blog.update({
      where: { id: post.id },
      data: {
        coverImage: coverImage ?? null,
        showOnHome: formData.get("showOnHome") === "on",
        homeOrder: Number.isFinite(order)
          ? Math.min(Math.max(order, 0), 9999)
          : 0,
      },
    });
  } catch (error) {
    console.error("Update magazine settings failed:", error);
    return failure(t("ذخیره تنظیمات مجله انجام نشد. دوباره تلاش کنید."));
  }

  revalidatePath("/admin/magazine");
  refreshBlog(post.slug);
  return success(t("تنظیمات مجله برای «{title}» ذخیره شد.", { title: post.title }));
};

export const deleteBlogPost = async (id: string): Promise<FormState> => {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) return failure(t(admin.error));

  const post = await prisma.blog.findUnique({ where: { id } });
  if (!post) return failure(t("مقاله پیدا نشد."));

  try {
    await prisma.blog.delete({ where: { id } });
  } catch (error) {
    console.error("Delete blog post failed:", error);
    return failure(t("حذف مقاله انجام نشد. دوباره تلاش کنید."));
  }

  refreshBlog(post.slug);
  return success(t("مقاله «{title}» حذف شد.", { title: post.title }));
};
