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

/**
 * Returns `base`, `base-2`, `base-3`, … — whichever is not in `taken`.
 * Used for slugs that must be unique (blog posts, admin-made categories).
 */
export const nextAvailableSlug = (
  base: string,
  taken: Iterable<string>
): string => {
  const used = new Set(taken);
  if (!used.has(base)) return base;
  let index = 2;
  while (used.has(`${base}-${index}`)) index += 1;
  return `${base}-${index}`;
};
