/**
 * Turns a category name into a URL segment. Persian letters are kept (they are
 * valid in a path), spaces and punctuation collapse into a single dash.
 */
export const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/\u200c/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
