import { unstable_cache } from "next/cache";

/**
 * Shared read cache for the public pages.
 *
 * Every page renders on each request because the language comes from a cookie,
 * so the database reads are cached instead of the HTML: one query per tag per
 * window, no matter how many visitors or crawlers arrive. Mutations clear the
 * matching tag with `revalidateTag`, right next to the `revalidatePath` calls
 * they already make.
 */
export const CACHE_TAGS = {
  faq: "faq",
  specialties: "specialties",
  blog: "blog",
  about: "about",
  testimonials: "testimonials",
  stats: "stats",
} as const;

/** Content changes only when an admin saves; counts can wait five minutes. */
export const CACHE_SECONDS = {
  content: 3600,
  stats: 300,
} as const;

/**
 * Wraps a read in Next's data cache. The arguments become part of the key, so
 * `getPublishedPosts("cat")` and `getPublishedPosts()` are cached separately.
 *
 * Dates are converted by the caller: the cache stores JSON, and a `Date` would
 * come back as a string.
 */
export const cached = <Result, Args extends unknown[] = []>(
  name: string,
  tags: readonly string[],
  revalidate: number,
  read: (...args: Args) => Promise<Result>
) => {
  return (...args: Args): Promise<Result> =>
    unstable_cache(() => read(...args), [name, JSON.stringify(args)], {
      tags: [...tags],
      revalidate,
    })();
};
