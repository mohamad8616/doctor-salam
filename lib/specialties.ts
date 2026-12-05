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

export const getSpecialtyBySlug = (slug: string) =>
  prisma.category.findUnique({ where: { slug } });
