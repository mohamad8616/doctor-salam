/** Sorting options for the admin blog list. Values are plain query strings. */

export const BLOG_SORTS = ["newest", "oldest", "title", "status"] as const;
export type BlogSort = (typeof BLOG_SORTS)[number];

export const BLOG_SORT_LABELS: Record<BlogSort, string> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
  title: "عنوان",
  status: "وضعیت انتشار",
};

export const parseBlogSort = (value?: string | null): BlogSort =>
  BLOG_SORTS.includes(value as BlogSort) ? (value as BlogSort) : "newest";

export const blogOrderBy = (sort: BlogSort) => {
  switch (sort) {
    case "oldest":
      return [{ createdAt: "asc" as const }];
    case "title":
      return [{ title: "asc" as const }];
    case "status":
      return [{ published: "desc" as const }, { createdAt: "desc" as const }];
    default:
      return [{ createdAt: "desc" as const }];
  }
};

export const BLOG_STATUS_FILTERS = ["all", "published", "draft"] as const;
export type BlogStatusFilter = (typeof BLOG_STATUS_FILTERS)[number];

export const parseBlogStatus = (value?: string | null): BlogStatusFilter =>
  BLOG_STATUS_FILTERS.includes(value as BlogStatusFilter)
    ? (value as BlogStatusFilter)
    : "all";
