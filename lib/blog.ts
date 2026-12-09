import { prisma } from "@/prisma/prisma";

/**
 * Health blog data. Categories are rows (the footer lists them), posts are
 * doctor-authored articles; the public pages only ever read published posts.
 */

export const getBlogCategories = () =>
  prisma.blogCategory.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      icon: true,
      description: true,
      _count: { select: { posts: { where: { published: true } } } },
    },
  });

export type BlogCategoryListItem = Awaited<
  ReturnType<typeof getBlogCategories>
>[number];

export const getBlogCategoryBySlug = (slug: string) =>
  prisma.blogCategory.findUnique({ where: { slug } });

const postCardSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  readingMinutes: true,
  coverImage: true,
  createdAt: true,
  doctorId: true,
  category: { select: { name: true, slug: true, icon: true } },
  doctor: {
    select: { specialty: true, user: { select: { name: true } } },
  },
} as const;

export const getPublishedPosts = (categoryId?: string) =>
  prisma.blog.findMany({
    where: {
      published: true,
      ...(categoryId ? { categoryId } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: postCardSelect,
  });

export type BlogPostCard = Awaited<
  ReturnType<typeof getPublishedPosts>
>[number];

/**
 * The newest published articles for the home page magazine row. Cards only need
 * the cover, title, excerpt and date, so the author and reading time stay out.
 */
export const getHomeBlogPosts = (take = 8) =>
  prisma.blog.findMany({
    where: { published: true, showOnHome: true },
    orderBy: [{ homeOrder: "asc" }, { createdAt: "desc" }],
    take,
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      coverImage: true,
      createdAt: true,
      category: { select: { name: true, slug: true, icon: true } },
    },
  });

export type HomeBlogPost = Awaited<ReturnType<typeof getHomeBlogPosts>>[number];

export const getPublishedPostBySlug = (slug: string) =>
  prisma.blog.findFirst({
    where: { slug, published: true },
    // `updatedAt` feeds the article's dateModified and the sitemap.
    select: { ...postCardSelect, content: true, updatedAt: true },
  });
