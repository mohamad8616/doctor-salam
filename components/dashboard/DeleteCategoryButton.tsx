"use client";

import { useState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { deleteCategory } from "@/lib/admin-actions";

export function DeleteCategoryButton({
  categoryId,
  name,
}: {
  categoryId: string;
  name: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const { t } = useI18n();

  const handleDelete = () => {
    if (!window.confirm(t("دسته‌بندی «{name}» حذف شود؟", { name }))) return;
    setError(undefined);
    startTransition(async () => {
      const result = await deleteCategory(categoryId);
      if (result.status === "error") setError(result.message ?? "حذف انجام نشد.");
    });
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="text-destructive hover:text-destructive"
        onClick={handleDelete}
        disabled={pending}
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        )}
        {t("حذف")}
      </Button>
      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {t(error)}
        </p>
      )}
    </div>
  );
}
