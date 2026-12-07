import { describe, expect, it } from "vitest";
import { blogCategories, blogPosts } from "../prisma/blog-data";
import { formatFileSize, safeFileName } from "@/lib/media";

describe("blog seed data", () => {
  it("has the eight footer categories with unique slugs", () => {
    expect(blogCategories).toHaveLength(8);
    const slugs = blogCategories.map((category) => category.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs).toContain("nutrition");
    expect(slugs).toContain("children-health");
  });

  it("files every article under a real category", () => {
    const slugs = new Set(blogCategories.map((category) => category.slug));
    for (const post of blogPosts) {
      expect(slugs.has(post.categorySlug), post.slug).toBe(true);
    }
  });

  it("has unique slugs, readable content and a sensible reading time", () => {
    const slugs = blogPosts.map((post) => post.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(blogPosts.length).toBeGreaterThanOrEqual(28);

    for (const post of blogPosts) {
      expect(post.title.length).toBeGreaterThan(4);
      expect(post.excerpt.length).toBeGreaterThan(10);
      expect(post.content.split(/\n{2,}/).length).toBeGreaterThanOrEqual(3);
      expect(post.readingMinutes).toBeGreaterThanOrEqual(1);
      expect(post.readingMinutes).toBeLessThanOrEqual(60);
    }
  });
});

describe("file helpers used by the media page", () => {
  it("formats sizes", () => {
    expect(formatFileSize(0)).toBe("0 B");
    expect(formatFileSize(1536)).toBe("1.5 KB");
  });

  it("sanitizes unsafe paths", () => {
    expect(safeFileName("../../etc/passwd.png")).toBe("etc-passwd.png");
  });
});
