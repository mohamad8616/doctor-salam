import { describe, expect, it } from "vitest";
import {
  buildMediaPath,
  formatFileSize,
  isSafeImageUrl,
  MAX_IMAGE_BYTES,
  mediaOrderBy,
  normalizeFolderSlug,
  parseMediaSort,
  safeFileName,
  validateImageUpload,
} from "@/lib/media";

describe("media sorting", () => {
  it("falls back to newest for unknown values", () => {
    expect(parseMediaSort(undefined)).toBe("newest");
    expect(parseMediaSort("nonsense")).toBe("newest");
  });

  it("accepts every offered sort", () => {
    expect(parseMediaSort("oldest")).toBe("oldest");
    expect(parseMediaSort("name")).toBe("name");
    expect(parseMediaSort("name-desc")).toBe("name-desc");
    expect(parseMediaSort("size")).toBe("size");
  });

  it("maps each sort to a Prisma orderBy", () => {
    expect(mediaOrderBy("newest")).toEqual([{ createdAt: "desc" }]);
    expect(mediaOrderBy("oldest")).toEqual([{ createdAt: "asc" }]);
    expect(mediaOrderBy("name")).toEqual([{ name: "asc" }]);
    expect(mediaOrderBy("name-desc")).toEqual([{ name: "desc" }]);
    expect(mediaOrderBy("size")).toEqual([{ size: "desc" }]);
  });
});

describe("folder and file names", () => {
  it("normalizes folder names into safe slugs", () => {
    expect(normalizeFolderSlug("Blog Covers")).toBe("blog-covers");
    expect(normalizeFolderSlug("  ")).toBe("general");
    expect(normalizeFolderSlug("تصاویر")).toBe("general");
  });

  it("keeps a safe file name and extension", () => {
    expect(safeFileName("My Photo.JPG")).toBe("my-photo.jpg");
    expect(safeFileName("../../etc/passwd.png")).toBe("etc-passwd.png");
  });

  it("adds an extension from the content type when missing", () => {
    expect(safeFileName("cover", "image/webp")).toBe("cover.webp");
    expect(safeFileName("photo", "image/jpeg")).toBe("photo.jpg");
  });

  it("builds the blob path under media/<folder>/", () => {
    expect(
      buildMediaPath({
        folder: "Blog Covers",
        filename: "cover.png",
        contentType: "image/png",
        key: "abc123",
      })
    ).toBe("media/blog-covers/abc123-cover.png");
  });
});

describe("upload validation", () => {
  it("accepts a normal image", () => {
    expect(
      validateImageUpload({ contentType: "image/jpeg", size: 1024 })
    ).toEqual({ ok: true });
  });

  it("rejects empty, oversized and non-image files", () => {
    expect(
      validateImageUpload({ contentType: "image/png", size: 0 })
    ).toEqual({ ok: false, reason: "empty" });
    expect(
      validateImageUpload({
        contentType: "image/png",
        size: MAX_IMAGE_BYTES + 1,
      })
    ).toEqual({ ok: false, reason: "size" });
    expect(
      validateImageUpload({ contentType: "application/pdf", size: 10 })
    ).toEqual({ ok: false, reason: "type" });
  });
});

describe("image URLs and sizes", () => {
  it("only trusts absolute http(s) URLs", () => {
    expect(isSafeImageUrl("https://example.com/a.png")).toBe(true);
    expect(isSafeImageUrl("http://localhost:3000/a.png")).toBe(true);
    expect(isSafeImageUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeImageUrl("/uploads/a.png")).toBe(false);
    expect(isSafeImageUrl("not a url")).toBe(false);
  });

  it("formats byte sizes for the media cards", () => {
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(2048)).toBe("2.0 KB");
    expect(formatFileSize(3 * 1024 * 1024)).toBe("3.0 MB");
  });
});
