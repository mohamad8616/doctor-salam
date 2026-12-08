"use client";

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/**
 * URL + upload field for any entity photo or blog cover. Uploads through
 * /api/admin/media (Vercel Blob); the chosen URL is submitted as `name`.
 */
export const ImageField = ({
  name,
  defaultValue,
  folderSlug,
  configured,
  label,
  library,
}: {
  name: string;
  defaultValue?: string | null;
  folderSlug: string;
  configured: boolean;
  label?: string;
  /** Already uploaded images the admin may pick instead of uploading again. */
  library?: { id: string; url: string; name: string }[];
}) => {
  const { t } = useI18n();
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", folderSlug);
      const response = await fetch("/api/admin/media", { method: "POST", body });
      const payload = (await response.json()) as {
        file?: { url: string };
        error?: string;
      };
      if (!response.ok || !payload.file) {
        throw new Error(payload.error || t("آپلود تصویر انجام نشد."));
      }
      setUrl(payload.file.url);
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
    <div className="space-y-2">
      {label && <p className="text-sm font-medium">{label}</p>}

      <div className="flex flex-wrap items-start gap-3">
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
          {url ? (
            <Image
              src={url}
              alt={t("پیش‌نمایش تصویر")}
              fill
              unoptimized
              sizes="80px"
              className="object-cover"
            />
          ) : (
            <ImagePlus className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 space-y-2">
          <Input
            name={name}
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://…"
            dir="ltr"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!configured || busy}
              onClick={() => fileRef.current?.click()}
            >
              {busy ? (
                <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ImagePlus className="me-2 h-4 w-4" aria-hidden="true" />
              )}
              {t("آپلود تصویر")}
            </Button>
            {url && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setUrl("")}
              >
                <Trash2 className="me-2 h-4 w-4" aria-hidden="true" />
                {t("حذف تصویر")}
              </Button>
            )}
          </div>

          {library && library.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs text-muted-foreground">{t("انتخاب از رسانه")}</p>
              <div className="flex max-h-28 flex-wrap gap-2 overflow-y-auto rounded-lg border p-2">
                {library.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={item.name}
                    aria-pressed={url === item.url}
                    onClick={() => setUrl(item.url)}
                    className={cn(
                      "relative h-12 w-12 shrink-0 overflow-hidden rounded-md border bg-muted transition-shadow",
                      url === item.url && "ring-2 ring-primary ring-offset-1"
                    )}
                  >
                    <Image
                      src={item.url}
                      alt=""
                      fill
                      unoptimized
                      sizes="48px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {!configured && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              {t(
                "آپلود هنوز فعال نیست؛ متغیر BLOB_READ_WRITE_TOKEN را تنظیم کنید یا نشانی تصویر را دستی وارد کنید."
              )}
            </p>
          )}
          {error && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
