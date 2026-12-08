import { prisma } from "@/prisma/prisma";

/**
 * Frequently asked questions. Rows live in the `faq` table and are written in
 * the admin panel, so both the home page section and the admin screen read the
 * same source.
 */
export const getPublishedFaqs = () =>
  prisma.faq.findMany({
    where: { published: true },
    orderBy: [{ audience: "asc" }, { position: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      question: true,
      answer: true,
      audience: true,
      position: true,
    },
  });

export type FaqItem = Awaited<ReturnType<typeof getPublishedFaqs>>[number];

export const getFaqsForAdmin = () =>
  prisma.faq.findMany({
    orderBy: [
      { audience: "asc" },
      { position: "asc" },
      { createdAt: "asc" },
    ],
  });

export type AdminFaqItem = Awaited<ReturnType<typeof getFaqsForAdmin>>[number];
