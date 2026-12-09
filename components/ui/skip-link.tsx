"use client";

import { useI18n } from "@/components/i18n/I18nProvider";

/**
 * Keyboard and screen-reader users land on the navbar first on every page.
 * This link stays invisible until it takes focus and then jumps past the
 * navigation straight to `<main id="main-content">`.
 */
export function SkipLink({ targetId = "main-content" }: { targetId?: string }) {
  const { t } = useI18n();

  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg"
    >
      {t("رفتن به محتوای اصلی")}
    </a>
  );
}
