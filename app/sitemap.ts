import type { MetadataRoute } from "next";
import { findCategories } from "@/lib/find-categories";
import { LOCALES } from "@/lib/i18n/config";
import { alternatePaths, localizedPath } from "@/lib/i18n/paths";
import { absoluteUrl } from "@/lib/seo";
import { prisma } from "@/prisma/prisma";

/**
 * Every public page: the fixed routes plus one entry per specialty, blog
 * category, published article, doctor and facility — each in the three
 * languages, with `hreflang` alternates. Rendered per request because the rows
 * change from the admin panel; a static sitemap would go stale as soon as
 * someone publishes an article.
 */
// The list changes only when content is saved, so one build per hour is enough
// for crawlers instead of a database round trip on every request.
export const revalidate = 3600;

type Entry = MetadataRoute.Sitemap[number];

/** The same page in each language, linked to each other with `hreflang`. */
const inEveryLanguage = (
  path: string,
  lastModified: Date,
  changeFrequency: Entry["changeFrequency"],
  priority: number
): MetadataRoute.Sitemap =>
  LOCALES.map((locale) => ({
    url: absoluteUrl(localizedPath(locale, path)),
    lastModified,
    changeFrequency,
    priority,
    alternates: { languages: alternatePaths(path) },
  }));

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
    ...inEveryLanguage("/", now, "daily", 1),
    ...inEveryLanguage("/find", now, "weekly", 0.9),
    ...inEveryLanguage("/specialties", now, "weekly", 0.8),
    ...findCategories.flatMap((category) =>
      inEveryLanguage(`/find/${category.slug}`, now, "weekly", 0.7)
    ),
    ...inEveryLanguage("/blog", now, "daily", 0.8),
    ...inEveryLanguage("/about", now, "monthly", 0.6),
  ];

  const specialtyEntries: MetadataRoute.Sitemap = specialties.flatMap((row) =>
    row.slug
      ? inEveryLanguage(`/specialties/${row.slug}`, row.updatedAt, "weekly", 0.6)
      : []
  );

  const blogCategoryEntries: MetadataRoute.Sitemap = blogCategories.flatMap(
    (row) => inEveryLanguage(`/blog/category/${row.slug}`, row.updatedAt, "weekly", 0.5)
  );

  const postEntries: MetadataRoute.Sitemap = posts.flatMap((row) =>
    inEveryLanguage(`/blog/${row.slug}`, row.updatedAt, "monthly", 0.7)
  );

  const doctorEntries: MetadataRoute.Sitemap = doctors.flatMap((row) =>
    inEveryLanguage(`/doctors/${row.id}`, row.updatedAt, "monthly", 0.6)
  );

  // A facility page lives under the section that lists its type; a type with no
  // section (should not happen) is skipped instead of producing a dead link.
  const facilityEntries: MetadataRoute.Sitemap = facilities.flatMap((row) => {
    const section = findCategories.find(
      (category) => category.facilityType === row.type
    );
    return section
      ? inEveryLanguage(`/find/${section.slug}/${row.slug}`, row.updatedAt, "monthly", 0.5)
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
