import { NextResponse } from "next/server";
import { prisma } from "@/prisma/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { getTranslator } from "@/lib/i18n/server";
import { validateImageUpload } from "@/lib/media";
import {
  BlobNotConfiguredError,
  BLOB_TOKEN_ENV,
  isBlobConfigured,
  uploadImageToBlob,
} from "@/lib/storage";

/**
 * POST /api/admin/media — multipart upload of one image.
 * Fields: `file`, optional `folder` (slug, defaults to `general`).
 * The browser can only reach this as a signed-in admin; the file is validated
 * before anything is sent to Blob.
 */
export async function POST(request: Request) {
  const t = await getTranslator();
  const admin = await requireAdmin();
  if (admin.error) {
    return NextResponse.json({ error: t(admin.error) }, { status: 403 });
  }

  if (!isBlobConfigured()) {
    return NextResponse.json(
      {
        error: t(
          "آپلود فایل هنوز فعال نیست. متغیر {env} را در محیط پروژه تنظیم کنید.",
          { env: BLOB_TOKEN_ENV }
        ),
        code: "BLOB_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const folderSlug = String(formData.get("folder") || "general");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: t("فایلی انتخاب نشده است.") }, { status: 400 });
  }

  const validation = validateImageUpload({
    contentType: file.type,
    size: file.size,
  });
  if (!validation.ok) {
    const message =
      validation.reason === "size"
        ? t("حجم فایل بیشتر از ۵ مگابایت است.")
        : validation.reason === "type"
        ? t("فقط تصویر JPEG، PNG، WebP، GIF یا SVG مجاز است.")
        : t("فایل خالی است.");
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const folder = await prisma.mediaFolder.upsert({
    where: { slug: folderSlug },
    update: {},
    create: { slug: folderSlug, name: folderSlug },
  });

  try {
    const key = `${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 8)}`;
    const blob = await uploadImageToBlob({
      file,
      folder: folder.slug,
      key,
    });

    const record = await prisma.mediaFile.create({
      data: {
        name: file.name,
        url: blob.url,
        pathname: blob.pathname,
        contentType: file.type,
        size: file.size,
        folderId: folder.id,
        uploadedById: admin.userId,
      },
    });

    return NextResponse.json({ file: record }, { status: 201 });
  } catch (error) {
    if (error instanceof BlobNotConfiguredError) {
      return NextResponse.json(
        { error: t("آپلود فایل هنوز فعال نیست."), code: "BLOB_NOT_CONFIGURED" },
        { status: 503 }
      );
    }
    console.error("Media upload failed:", error);
    return NextResponse.json(
      { error: t("آپلود تصویر انجام نشد. دوباره تلاش کنید.") },
      { status: 500 }
    );
  }
}
