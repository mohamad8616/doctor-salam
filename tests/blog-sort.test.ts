import { describe, expect, it } from "vitest";
import {
  blogOrderBy,
  BLOG_SORTS,
  parseBlogSort,
  parseBlogStatus,
} from "@/lib/blog-sort";
import { nextAvailableSlug, slugify } from "@/lib/slug";

describe("blog sorting", () => {
  it("defaults to newest and accepts every option", () => {
    expect(parseBlogSort(null)).toBe("newest");
    expect(parseBlogSort("bogus")).toBe("newest");
    for (const sort of BLOG_SORTS) {
      expect(parseBlogSort(sort)).toBe(sort);
    }
  });

  it("builds stable orderBy clauses", () => {
    expect(blogOrderBy("newest")).toEqual([{ createdAt: "desc" }]);
    expect(blogOrderBy("oldest")).toEqual([{ createdAt: "asc" }]);
    expect(blogOrderBy("title")).toEqual([{ title: "asc" }]);
    expect(blogOrderBy("status")).toEqual([
      { published: "desc" },
      { createdAt: "desc" },
    ]);
  });

  it("parses the status filter", () => {
    expect(parseBlogStatus("published")).toBe("published");
    expect(parseBlogStatus("draft")).toBe("draft");
    expect(parseBlogStatus("whatever")).toBe("all");
    expect(parseBlogStatus(undefined)).toBe("all");
  });
});

describe("slugs", () => {
  it("keeps Persian letters and collapses punctuation", () => {
    expect(slugify("سلامت روان")).toBe("سلامت-روان");
    expect(slugify("  Sleep & Mental Health  ")).toBe("sleep-mental-health");
  });

  it("adds the first free numeric suffix", () => {
    expect(nextAvailableSlug("article", [])).toBe("article");
    expect(nextAvailableSlug("article", ["article"])).toBe("article-2");
    expect(nextAvailableSlug("article", ["article", "article-2"])).toBe(
      "article-3"
    );
    expect(nextAvailableSlug("article", ["article", "article-3"])).toBe(
      "article-2"
    );
  });
});
