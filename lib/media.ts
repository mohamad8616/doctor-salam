/**
 * Media library rules shared by the admin UI, the upload route and the tests.
 * Pure functions only — no database or Blob access here.
 */

/** Env var that enables uploads; safe to read in the browser for the setup hint. */
export const BLOB_TOKEN_ENV = "BLOB_READ_WRITE_TOKEN";

export const DEFAULT_MEDIA_FOLDERS = [
  {
    slug: "blog",
    name: "تصاویر بلاگ",
    description: "کاور مقالات سلامت",
  },
  {
    slug: "avatars",
    name: "عکس پروفایل",
    description: "تصویر پزشکان، بیماران و مدیران",
  },
  {
    slug: "facilities",
    name: "تصاویر مراکز درمانی",
    description: "بیمارستان‌ها، کلینیک‌ها، داروخانه‌ها و آزمایشگاه‌ها",
  },
  {
    slug: "general",
    name: "عمومی",
    description: "سایر تصاویر سایت",
  },
] as const;

export const MEDIA_SORTS = ["newest", "oldest", "name", "name-desc", "size"] as const;
export type MediaSort = (typeof MEDIA_SORTS)[number];

export const MEDIA_SORT_LABELS: Record<MediaSort, string> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
  name: "نام (الفبا)",
  "name-desc": "نام (برعکس)",
  size: "بزرگ‌ترین حجم",
};

/** Unknown or missing values fall back to newest-first. */
export const parseMediaSort = (value?: string | null): MediaSort =>
  MEDIA_SORTS.includes(value as MediaSort) ? (value as MediaSort) : "newest";

export const mediaOrderBy = (sort: MediaSort) => {
  switch (sort) {
    case "oldest":
      return [{ createdAt: "asc" as const }];
    case "name":
      return [{ name: "asc" as const }];
    case "name-desc":
      return [{ name: "desc" as const }];
    case "size":
      return [{ size: "desc" as const }];
    default:
      return [{ createdAt: "desc" as const }];
  }
};

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
] as const;

export type ImageUpload = {
  contentType: string;
  size: number;
};

export type UploadValidation =
  | { ok: true }
  | { ok: false; reason: "type" | "size" | "empty" };

/** Shared by the browser hint and the server route, so both agree. */
export const validateImageUpload = ({
  contentType,
  size,
}: ImageUpload): UploadValidation => {
  if (!Number.isFinite(size) || size <= 0) return { ok: false, reason: "empty" };
  if (!ALLOWED_IMAGE_TYPES.includes(contentType as never)) {
    return { ok: false, reason: "type" };
  }
  if (size > MAX_IMAGE_BYTES) return { ok: false, reason: "size" };
  return { ok: true };
};

const EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

export const normalizeFolderSlug = (value: string) => {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized || "general";
};

/** Turns any file name into a safe Blob path segment. */
export const safeFileName = (filename: string, contentType?: string) => {
  const base = filename
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}._-]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .slice(-80);

  const hasExtension = /\.[a-z0-9]{2,5}$/.test(base);
  if (hasExtension) return base || "file";

  const extension = contentType ? EXTENSION_BY_TYPE[contentType] ?? "bin" : "bin";
  return `${base || "file"}.${extension}`;
};

/** `media/<folder>/<key>-<name>`; the key keeps two same-named files apart. */
export const buildMediaPath = ({
  folder,
  filename,
  contentType,
  key,
}: {
  folder: string;
  filename: string;
  contentType?: string;
  key: string;
}) =>
  `media/${normalizeFolderSlug(folder)}/${key}-${safeFileName(
    filename,
    contentType
  )}`;

/** Only absolute http(s) image URLs are accepted for entity photos. */
export const isSafeImageUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};

export const formatFileSize = (bytes: number) => {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
