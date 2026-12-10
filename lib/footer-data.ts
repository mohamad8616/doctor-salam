import { prisma } from "@/prisma/prisma";
import { CACHE_SECONDS, CACHE_TAGS, cached } from "./cache";

/**
 * What the footer lists: the first few specialties and every health category.
 * The root layout needs it on every page, so it is cached and cleared when a
 * category or a blog category changes.
 */
export const getFooterData = cached(
  "footer:data",
  [CACHE_TAGS.specialties, CACHE_TAGS.blog],
  CACHE_SECONDS.content,
  async () => {
    const [categories, healthCategories] = await Promise.all([
      prisma.category.findMany({
        where: { slug: { not: null } },
        orderBy: { createdAt: "asc" },
        take: 4,
        select: { slug: true, name: true, icon: true },
      }),
      prisma.blogCategory.findMany({
        orderBy: { createdAt: "asc" },
        select: { slug: true, name: true, icon: true },
      }),
    ]);

    return { categories, healthCategories };
  }
);
