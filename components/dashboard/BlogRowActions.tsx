"use client";

import { Eye, EyeOff, Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import {
  deleteBlogPost,
  toggleBlogPostPublished,
} from "@/lib/blog-actions";

export const BlogRowActions = ({
  id,
  title,
  published,
}: {
  id: string;
  title: string;
  published: boolean;
}) => {
  const { t } = useI18n();
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const toggle = () => {
    startTransition(async () => {
      const result = await toggleBlogPostPublished(id);
      setMessage(result.message ?? null);
      router.refresh();
    });
  };

  const remove = () => {
    if (
      !window.confirm(
        t("مقاله «{title}» برای همیشه حذف شود؟", { title })
      )
    ) {
      return;
    }
    startTransition(async () => {
      const result = await deleteBlogPost(id);
      setMessage(result.message ?? null);
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-1">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={toggle}
          disabled={pending}
        >
          {published ? (
            <EyeOff className="me-2 h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="me-2 h-4 w-4" aria-hidden="true" />
          )}
          {published ? t("لغو انتشار") : t("انتشار")}
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="text-destructive hover:text-destructive"
          onClick={remove}
          disabled={pending}
          aria-label={t("حذف مقاله")}
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
        </Button>
      </div>
      {message && (
        <p role="status" className="max-w-56 text-end text-xs text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
};
