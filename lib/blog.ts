import { prisma } from "@/prisma/prisma";
import { CACHE_SECONDS, CACHE_TAGS, cached } from "./cache";

/**
 * Health blog data. Categories are rows (the footer lists them), posts are
 * doctor-authored articles; the public pages only ever read published posts.
 *
 * Reads are cached by tag, and dates travel through the cache as text because
 * the cache keeps JSON. Each public function turns them back into a `Date`.
 */

export const getBlogCategories = cached(
  "blog:categories",
  [CACHE_TAGS.blog],
  CACHE_SECONDS.content,
  () =>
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
    })
);

export type BlogCategoryListItem = Awaited<
  ReturnType<typeof getBlogCategories>
>[number];

const readBlogCategoryBySlug = cached(
  "blog:category-by-slug",
  [CACHE_TAGS.blog],
  CACHE_SECONDS.content,
  async (slug: string) => {
    const row = await prisma.blogCategory.findUnique({ where: { slug } });
    return row && {
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
);

export const getBlogCategoryBySlug = async (slug: string) => {
  const row = await readBlogCategoryBySlug(slug);
  return (
    row && {
      ...row,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt),
    }
  );
};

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

const readPublishedPosts = cached(
  "blog:published",
  [CACHE_TAGS.blog],
  CACHE_SECONDS.content,
  async (categoryId?: string) => {
    const rows = await prisma.blog.findMany({
      where: {
        published: true,
        ...(categoryId ? { categoryId } : {}),
      },
      orderBy: { createdAt: "desc" },
      select: postCardSelect,
    });
    return rows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    }));
  }
);

export const getPublishedPosts = async (categoryId?: string) =>
  (await readPublishedPosts(categoryId)).map((row) => ({
    ...row,
    createdAt: new Date(row.createdAt),
  }));

export type BlogPostCard = Awaited<
  ReturnType<typeof getPublishedPosts>
>[number];

/**
 * The newest published articles for the home page magazine row. Cards only need
 * the cover, title, excerpt and date, so the author and reading time stay out.
 */
const readHomeBlogPosts = cached(
  "blog:home",
  [CACHE_TAGS.blog],
  CACHE_SECONDS.content,
  async (take: number) => {
    const rows = await prisma.blog.findMany({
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
    return rows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    }));
  }
);

export const getHomeBlogPosts = async (take = 8) =>
  (await readHomeBlogPosts(take)).map((row) => ({
    ...row,
    createdAt: new Date(row.createdAt),
  }));

export type HomeBlogPost = Awaited<ReturnType<typeof getHomeBlogPosts>>[number];

const readPublishedPostBySlug = cached(
  "blog:post-by-slug",
  [CACHE_TAGS.blog],
  CACHE_SECONDS.content,
  async (slug: string) => {
    const row = await prisma.blog.findFirst({
      where: { slug, published: true },
      // `updatedAt` feeds the article's dateModified and the sitemap.
      select: { ...postCardSelect, content: true, updatedAt: true },
    });
    return row && {
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
);

export const getPublishedPostBySlug = async (slug: string) => {
  const row = await readPublishedPostBySlug(slug);
  return (
    row && {
      ...row,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt),
    }
  );
};
