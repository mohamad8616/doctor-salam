import { prisma } from "@/prisma/prisma";
import { CACHE_SECONDS, CACHE_TAGS, cached } from "./cache";

/**
 * Frequently asked questions. Rows live in the `faq` table and are written in
 * the admin panel, so both the home page section and the admin screen read the
 * same source. Each row carries the question and answer in the three site
 * languages; the UI picks one and falls back to Persian.
 */
export const getPublishedFaqs = cached(
  "faqs:published",
  [CACHE_TAGS.faq],
  CACHE_SECONDS.content,
  () =>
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
    })
);

export type FaqItem = Awaited<ReturnType<typeof getPublishedFaqs>>[number];

/** The admin table is never cached: it must show the last save. */
export const getFaqsForAdmin = () =>
  prisma.faq.findMany({
    orderBy: [
      { audience: "asc" },
      { position: "asc" },
      { createdAt: "asc" },
    ],
  });

export type AdminFaqItem = Awaited<ReturnType<typeof getFaqsForAdmin>>[number];
