import { prisma } from "@/prisma/prisma";

/**
 * Specialties live in the `Category` table, so the public pages reflect what
 * the admin panel manages instead of a hardcoded list.
 */
export const getSpecialties = () =>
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
  });

export type SpecialtyListItem = Awaited<ReturnType<typeof getSpecialties>>[number];

/**
 * The tiles of the home page section. Which specialties appear, in what order
 * and in which colour is decided in the admin panel; the row is capped at ten
 * so it stays a single row on wide screens.
 */
export const getHomeSpecialties = () =>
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
  });

export type HomeSpecialty = Awaited<ReturnType<typeof getHomeSpecialties>>[number];

export const getSpecialtyBySlug = (slug: string) =>
  prisma.category.findUnique({ where: { slug } });
