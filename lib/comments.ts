import { prisma } from "@/prisma/prisma";

/**
 * Public comments. One row belongs to exactly one target: a blog article, a
 * doctor profile or a facility (hospital, clinic, pharmacy, lab, paraclinical
 * centre). Only published rows are read by the public pages.
 */
export type CommentTarget =
  | { blogId: string }
  | { doctorId: string }
  | { facilityId: string };

export const commentSelect = {
  id: true,
  body: true,
  rating: true,
  authorName: true,
  createdAt: true,
  author: { select: { image: true } },
} as const;

/** Newest first, capped so a page never renders an unbounded list. */
export const getComments = (target: CommentTarget, limit = 50) =>
  prisma.comment.findMany({
    where: { ...target, published: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: commentSelect,
  });

export type CommentListItem = Awaited<ReturnType<typeof getComments>>[number];

/** Average rating (0 when there is none) and how many comments exist. */
export const getCommentSummary = async (target: CommentTarget) => {
  const result = await prisma.comment.aggregate({
    where: { ...target, published: true },
    _avg: { rating: true },
    _count: { _all: true },
  });

  return {
    average: result._avg.rating ?? 0,
    count: result._count._all,
  };
};
