import { prisma } from "@/prisma/prisma";
import { CACHE_SECONDS, CACHE_TAGS, cached } from "./cache";

/**
 * The three numbers of the home page showcase plus the review total. They
 * change when an admin adds a doctor, a facility or a category, so they get
 * their own tag and a short window instead of the content window.
 */
export const getHomeStats = cached(
  "home:stats",
  [CACHE_TAGS.stats],
  CACHE_SECONDS.stats,
  async () => {
    const [doctors, facilities, specialties, testimonials] = await Promise.all([
      prisma.doctorProfile.count(),
      prisma.facility.count(),
      prisma.category.count(),
      prisma.testimonial.count({ where: { published: true } }),
    ]);

    return { doctors, facilities, specialties, testimonials };
  }
);
