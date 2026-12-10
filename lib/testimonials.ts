import { prisma } from "@/prisma/prisma";
import { CACHE_SECONDS, CACHE_TAGS, cached } from "./cache";

/** Published patient reviews for the homepage slider, newest first. */
const readTestimonials = cached(
  "testimonials:published",
  [CACHE_TAGS.testimonials],
  CACHE_SECONDS.content,
  async (limit: number) => {
    const rows = await prisma.testimonial.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        name: true,
        body: true,
        rating: true,
        createdAt: true,
        doctor: { select: { id: true, user: { select: { name: true } } } },
      },
    });
    // The cache keeps JSON, so send the date as text and restore it here.
    return rows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    }));
  }
);

export const getTestimonials = async (limit = 12) =>
  (await readTestimonials(limit)).map((row) => ({
    ...row,
    createdAt: new Date(row.createdAt),
  }));
