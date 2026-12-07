"use client";

import { CloudUpload, FolderUp, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { BLOB_TOKEN_ENV } from "@/lib/media";

/** Uploads one image into the selected media folder. */
export const MediaUploader = ({
  folders,
  configured,
  defaultFolder,
}: {
  folders: { slug: string; name: string }[];
  configured: boolean;
  defaultFolder: string;
}) => {
  const { t } = useI18n();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [folder, setFolder] = useState(defaultFolder);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const upload = async (files: FileList) => {
    setBusy(true);
    setError(null);
    setMessage(null);
    let uploaded = 0;

    try {
      for (const file of Array.from(files)) {
        const body = new FormData();
        body.append("file", file);
        body.append("folder", folder);
        const response = await fetch("/api/admin/media", {
          method: "POST",
          body,
        });
        const payload = (await response.json()) as { error?: string };
        if (!response.ok) {
          throw new Error(payload.error || t("آپلود تصویر انجام نشد."));
        }
        uploaded += 1;
      }
      setMessage(
        t("{count} فایل آپلود شد.", { count: uploaded })
      );
      router.refresh();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : t("آپلود تصویر انجام نشد.")
      );
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      {!configured && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
          <p className="font-medium">{t("اتصال به Vercel Blob هنوز تنظیم نشده است")}</p>
          <p className="mt-1 text-muted-foreground">
            {t(
              "برای فعال شدن آپلود، متغیر محیطی {env} را از داشبورد Vercel بگیرید و در فایل .env پروژه قرار دهید، سپس سرور را دوباره اجرا کنید.",
              { env: BLOB_TOKEN_ENV }
            )}
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground">{t("پوشه")}</span>
          <select
            value={folder}
            onChange={(event) => setFolder(event.target.value)}
            className="block h-9 rounded-md border border-input bg-background px-2 text-sm"
          >
            {folders.map((item) => (
              <option key={item.slug} value={item.slug}>
                {t(item.name)}
              </option>
            ))}
          </select>
        </label>

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
          multiple
          className="hidden"
          onChange={(event) => {
            if (event.target.files?.length) void upload(event.target.files);
          }}
        />

        <Button
          type="button"
          disabled={!configured || busy}
          onClick={() => fileRef.current?.click()}
        >
          {busy ? (
            <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <FolderUp className="me-2 h-4 w-4" aria-hidden="true" />
          )}
          {t("انتخاب و آپلود تصویر")}
        </Button>

        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <CloudUpload className="h-4 w-4" aria-hidden="true" />
          {t("حداکثر ۵ مگابایت؛ JPEG، PNG، WebP، GIF یا SVG")}
        </span>
      </div>

      {message && (
        <p role="status" className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};
