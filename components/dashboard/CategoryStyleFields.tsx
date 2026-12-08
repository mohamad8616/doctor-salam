"use client";

import { useId, useState } from "react";
import { CategoryIcon } from "@/components/category-icon";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SPECIALTY_ICON_KEYS } from "@/lib/specialty-icons";
import {
  SPECIALTY_TINT_KEYS,
  specialtyTint,
} from "@/lib/specialty-tints";
import { cn } from "@/lib/utils";

type Props = {
  icon?: string | null;
  tint?: string | null;
  position?: number;
  showOnHome?: boolean;
};

/**
 * The look-and-placement part of a category: which icon and accent colour the
 * home page tile uses, where it sits in the row and whether it is shown at all.
 * Shared by the create form and the edit dialog, and submitted through hidden
 * inputs because the pickers are buttons rather than native fields.
 */
export const CategoryStyleFields = ({
  icon,
  tint,
  position = 0,
  showOnHome = true,
}: Props) => {
  const { t } = useI18n();
  const positionId = useId();
  const [selectedIcon, setSelectedIcon] = useState(icon ?? "stethoscope");
  const [selectedTint, setSelectedTint] = useState(tint ?? "primary");
  const preview = specialtyTint(selectedTint);

  return (
    <>
      <input type="hidden" name="icon" value={selectedIcon} />
      <input type="hidden" name="tint" value={selectedTint} />

      <Field label={t("آیکون دسته‌بندی")}>
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
              preview.tile
            )}
          >
            <CategoryIcon name={selectedIcon} className={cn("h-5 w-5", preview.icon)} />
          </span>
          <div
            role="group"
            aria-label={t("آیکون دسته‌بندی")}
            className="grid max-h-32 flex-1 grid-cols-8 gap-1 overflow-y-auto rounded-lg border p-2 sm:grid-cols-10"
          >
            {SPECIALTY_ICON_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                aria-label={key}
                aria-pressed={selectedIcon === key}
                onClick={() => setSelectedIcon(key)}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                  selectedIcon === key &&
                    "bg-primary/10 text-primary ring-1 ring-primary/40"
                )}
              >
                <CategoryIcon name={key} className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>
      </Field>

      <Field label={t("رنگ آیکون")}>
        <div
          role="group"
          aria-label={t("رنگ آیکون")}
          className="flex flex-wrap gap-2"
        >
          {SPECIALTY_TINT_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              aria-label={key}
              aria-pressed={selectedTint === key}
              onClick={() => setSelectedTint(key)}
              className={cn(
                "h-7 w-7 rounded-full ring-offset-2 ring-offset-background transition-shadow",
                specialtyTint(key).swatch,
                selectedTint === key && "ring-2 ring-foreground/60"
              )}
            />
          ))}
        </div>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label={t("ترتیب نمایش")}
          htmlFor={positionId}
          hint={t("عدد کمتر، جلوتر نمایش داده می‌شود.")}
        >
          <Input
            id={positionId}
            name="position"
            type="number"
            min={0}
            max={9999}
            defaultValue={position}
          />
        </Field>

        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="showOnHome"
              defaultChecked={showOnHome}
              className="h-4 w-4 rounded border-input"
            />
            {t("نمایش در صفحه اصلی")}
          </label>
        </div>
      </div>
    </>
  );
};
