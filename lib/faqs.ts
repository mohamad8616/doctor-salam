import { prisma } from "@/prisma/prisma";

/**
 * Frequently asked questions. Rows live in the `faq` table and are written in
 * the admin panel, so both the home page section and the admin screen read the
 * same source. Each row carries the question and answer in the three site
 * languages; the UI picks one and falls back to Persian.
 */
export const getPublishedFaqs = () =>
  prisma.faq.findMany({
    where: { published: true },
    orderBy: [{ audience: "asc" }, { position: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      question: true,
      answer: true,
      questionEn: true,
      answerEn: true,
      questionCkb: true,
      answerCkb: true,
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
