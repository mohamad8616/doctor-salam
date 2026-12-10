import { prisma } from "@/prisma/prisma";
import { CACHE_SECONDS, CACHE_TAGS, cached } from "./cache";

/**
 * The public /about page is written in the admin panel: one `about_page` row
 * holds the hero and every `about_section` row is a zigzag band.
 */
export const ABOUT_PAGE_ID = "about";

const readAboutPage = cached(
  "about:page",
  [CACHE_TAGS.about],
  CACHE_SECONDS.content,
  async () => {
    const [page, sections] = await Promise.all([
      prisma.aboutPage.findUnique({ where: { id: ABOUT_PAGE_ID } }),
      prisma.aboutSection.findMany({
        where: { published: true },
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          eyebrow: true,
          heading: true,
          body: true,
          image: true,
          position: true,
        },
      }),
    ]);

    // The cache keeps JSON, so send the date as text and restore it here.
    return {
      page: page && { ...page, updatedAt: page.updatedAt.toISOString() },
      sections,
    };
  }
);

export const getAboutPage = async () => {
  const { page, sections } = await readAboutPage();
  return {
    page: page && { ...page, updatedAt: new Date(page.updatedAt) },
    sections,
  };
};

export type AboutSectionItem = Awaited<
  ReturnType<typeof getAboutPage>
>["sections"][number];

/** The admin screen is never cached: it must show the last save. */
export const getAboutForAdmin = async () => {
  const [page, sections] = await Promise.all([
    prisma.aboutPage.findUnique({ where: { id: ABOUT_PAGE_ID } }),
    prisma.aboutSection.findMany({
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  return { page, sections };
};
