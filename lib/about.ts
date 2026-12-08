import { prisma } from "@/prisma/prisma";

/**
 * The public /about page is written in the admin panel: one `about_page` row
 * holds the hero and every `about_section` row is a zigzag band.
 */
export const ABOUT_PAGE_ID = "about";

export const getAboutPage = async () => {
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

  return { page, sections };
};

export type AboutSectionItem = Awaited<
  ReturnType<typeof getAboutPage>
>["sections"][number];

export const getAboutForAdmin = async () => {
  const [page, sections] = await Promise.all([
    prisma.aboutPage.findUnique({ where: { id: ABOUT_PAGE_ID } }),
    prisma.aboutSection.findMany({
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  return { page, sections };
};
