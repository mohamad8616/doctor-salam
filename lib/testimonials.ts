import { prisma } from "@/prisma/prisma";

/** Published patient reviews for the homepage slider, newest first. */
export const getTestimonials = (limit = 12) =>
  prisma.testimonial.findMany({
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
