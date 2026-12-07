"use client";

import { usePathname, useRouter } from "next/navigation";
import { useI18n } from "@/components/i18n/I18nProvider";

/**
 * Sort picker for admin lists. It only rewrites the query string, so the page
 * stays a server component and sorting is shareable/bookmarkable.
 */
export const SortSelect = ({
  value,
  options,
  paramName = "sort",
  params = {},
}: {
  value: string;
  options: { value: string; label: string }[];
  paramName?: string;
  params?: Record<string, string | undefined>;
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">{t("ترتیب")}:</span>
      <select
        value={value}
        onChange={(event) => {
          const query = new URLSearchParams();
          for (const [key, item] of Object.entries(params)) {
            if (item) query.set(key, item);
          }
          query.set(paramName, event.target.value);
          router.push(`${pathname}?${query.toString()}`);
        }}
        className="h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {t(option.label)}
          </option>
        ))}
      </select>
    </label>
  );
};
