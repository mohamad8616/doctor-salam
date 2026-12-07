import { del, put } from "@vercel/blob";
import { BLOB_TOKEN_ENV, buildMediaPath } from "./media";

/**
 * Vercel Blob wrapper. Nothing here runs until an admin uploads a file, and the
 * token is optional: without it the UI shows setup guidance instead of failing.
 */

export { BLOB_TOKEN_ENV };

export const isBlobConfigured = () =>
  Boolean(process.env[BLOB_TOKEN_ENV]?.trim());

export class BlobNotConfiguredError extends Error {
  constructor() {
    super(`${BLOB_TOKEN_ENV} is not set`);
    this.name = "BlobNotConfiguredError";
  }
}

export async function uploadImageToBlob({
  file,
  folder,
  key,
}: {
  file: File;
  folder: string;
  key: string;
}) {
  if (!isBlobConfigured()) throw new BlobNotConfiguredError();

  const pathname = buildMediaPath({
    folder,
    filename: file.name,
    contentType: file.type,
    key,
  });

  const blob = await put(pathname, file, {
    access: "public",
    contentType: file.type,
    addRandomSuffix: false,
    token: process.env[BLOB_TOKEN_ENV],
  });

  return { url: blob.url, pathname: blob.pathname };
}

/** Best effort: a Blob that is already gone must not block deleting the row. */
export async function deleteBlobFile(url: string) {
  if (!isBlobConfigured()) return;
  try {
    await del(url, { token: process.env[BLOB_TOKEN_ENV] });
  } catch (error) {
    console.error("Deleting Blob failed:", error);
  }
}
