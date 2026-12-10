import { prisma } from "@/prisma/prisma";
import { CACHE_SECONDS, CACHE_TAGS, cached } from "./cache";

/**
 * Specialties live in the `Category` table, so the public pages reflect what
 * the admin panel manages instead of a hardcoded list.
 */
export const getSpecialties = cached(
  "specialties:list",
  [CACHE_TAGS.specialties],
  CACHE_SECONDS.content,
  () =>
    prisma.category.findMany({
      where: { slug: { not: null } },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        icon: true,
        description: true,
        _count: { select: { doctors: true } },
      },
    })
);

export type SpecialtyListItem = Awaited<ReturnType<typeof getSpecialties>>[number];

/**
 * The tiles of the home page section. Which specialties appear, in what order
 * and in which colour is decided in the admin panel; the row is capped at ten
 * so it stays a single row on wide screens.
 */
export const getHomeSpecialties = cached(
  "specialties:home",
  [CACHE_TAGS.specialties],
  CACHE_SECONDS.content,
  () =>
    prisma.category.findMany({
      where: { slug: { not: null }, showOnHome: true },
      orderBy: [{ position: "asc" }, { name: "asc" }],
      take: 10,
      select: {
        id: true,
        name: true,
        slug: true,
        icon: true,
        tint: true,
      },
    })
);

export type HomeSpecialty = Awaited<ReturnType<typeof getHomeSpecialties>>[number];

const readSpecialtyBySlug = cached(
  "specialties:by-slug",
  [CACHE_TAGS.specialties],
  CACHE_SECONDS.content,
  async (slug: string) => {
    const row = await prisma.category.findUnique({ where: { slug } });
    // The cache keeps JSON, so send the dates as text and restore them here.
    return row && {
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
);

export const getSpecialtyBySlug = async (slug: string) => {
  const row = await readSpecialtyBySlug(slug);
  return (
    row && {
      ...row,
      createdAt: new Date(row.createdAt),
      updatedAt: new Date(row.updatedAt),
    }
  );
};
