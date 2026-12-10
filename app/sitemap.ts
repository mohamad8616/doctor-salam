import type { MetadataRoute } from "next";
import { findCategories } from "@/lib/find-categories";
import { absoluteUrl } from "@/lib/seo";
import { prisma } from "@/prisma/prisma";

/**
 * Every public page: the fixed routes plus one entry per specialty, blog
 * category, published article, doctor and facility. Rendered per request
 * because the rows change from the admin panel; a static sitemap would go stale
 * as soon as someone publishes an article.
 */
// The list changes only when content is saved, so one build per hour is enough
// for crawlers instead of a database round trip on every request.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [specialties, blogCategories, posts, doctors, facilities] =
    await Promise.all([
      prisma.category.findMany({
        where: { slug: { not: null } },
        select: { slug: true, updatedAt: true },
      }),
      prisma.blogCategory.findMany({
        select: { slug: true, updatedAt: true },
      }),
      prisma.blog.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.doctorProfile.findMany({ select: { id: true, updatedAt: true } }),
      prisma.facility.findMany({
        select: { slug: true, type: true, updatedAt: true },
      }),
    ]);

  const now = new Date();

  const fixed: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/find"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/specialties"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    ...findCategories.map((category) => ({
      url: absoluteUrl(`/find/${category.slug}`),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    { url: absoluteUrl("/blog"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];

  const specialtyEntries: MetadataRoute.Sitemap = specialties.flatMap((row) =>
    row.slug
      ? [
          {
            url: absoluteUrl(`/specialties/${row.slug}`),
            lastModified: row.updatedAt,
            changeFrequency: "weekly" as const,
            priority: 0.6,
          },
        ]
      : []
  );

  const blogCategoryEntries: MetadataRoute.Sitemap = blogCategories.map((row) => ({
    url: absoluteUrl(`/blog/category/${row.slug}`),
    lastModified: row.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.5,
  }));

  const postEntries: MetadataRoute.Sitemap = posts.map((row) => ({
    url: absoluteUrl(`/blog/${row.slug}`),
    lastModified: row.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const doctorEntries: MetadataRoute.Sitemap = doctors.map((row) => ({
    url: absoluteUrl(`/doctors/${row.id}`),
    lastModified: row.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  // A facility page lives under the section that lists its type; a type with no
  // section (should not happen) is skipped instead of producing a dead link.
  const facilityEntries: MetadataRoute.Sitemap = facilities.flatMap((row) => {
    const section = findCategories.find(
      (category) => category.facilityType === row.type
    );
    return section
      ? [
          {
            url: absoluteUrl(`/find/${section.slug}/${row.slug}`),
            lastModified: row.updatedAt,
            changeFrequency: "monthly" as const,
            priority: 0.5,
          },
        ]
      : [];
  });

  return [
    ...fixed,
    ...specialtyEntries,
    ...blogCategoryEntries,
    ...postEntries,
    ...doctorEntries,
    ...facilityEntries,
  ];
}
