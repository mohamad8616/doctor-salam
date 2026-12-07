"use client";

import { Copy, Loader2, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { deleteMediaFile } from "@/lib/media-actions";
import { formatFileSize } from "@/lib/media";
import { MediaAltForm } from "./MediaAltForm";

export type MediaCardFile = {
  id: string;
  name: string;
  url: string;
  size: number;
  alt: string | null;
  folderName: string | null;
  date: string;
};

export const MediaCard = ({ file }: { file: MediaCardFile }) => {
  const { t } = useI18n();
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(file.url);
      setMessage(t("نشانی کپی شد"));
    } catch {
      setMessage(t("کپی نشد؛ نشانی را دستی انتخاب کنید."));
    }
  };

  const remove = () => {
    if (!window.confirm(t("این فایل از کتابخانه و حافظه ابری حذف شود؟"))) return;
    startTransition(async () => {
      const result = await deleteMediaFile(file.id);
      setMessage(result.message ?? null);
      router.refresh();
    });
  };

  return (
    <Card className="overflow-hidden">
      <div className="relative aspect-video bg-muted">
        <Image
          src={file.url}
          alt={file.alt || file.name}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, 320px"
          className="object-cover"
        />
      </div>
      <CardContent className="space-y-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-sm font-medium" title={file.name}>
            {file.name}
          </p>
          {file.folderName && (
            <Badge variant="secondary" className="shrink-0 text-[10px]">
              {t(file.folderName)}
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {formatFileSize(file.size)} — {file.date}
        </p>

        <MediaAltForm id={file.id} alt={file.alt} />

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void copy()}
          >
            <Copy className="me-2 h-4 w-4" aria-hidden="true" />
            {t("کپی نشانی")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={remove}
            disabled={pending}
          >
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="sr-only">{t("حذف فایل")}</span>
          </Button>
        </div>

        {message && (
          <p role="status" className="text-xs text-muted-foreground">
            {message}
          </p>
        )}
      </CardContent>
    </Card>
  );
};
