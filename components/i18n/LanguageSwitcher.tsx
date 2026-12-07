"use client";

import { Check, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LOCALE_LABELS, LOCALES } from "@/lib/i18n/config";
import { useI18n } from "./I18nProvider";

/**
 * Language picker shown next to the dark/light toggle. The choice is stored in
 * a cookie, so server components render in the chosen language too.
 */
export function LanguageSwitcher() {
  const { locale, setLocale, t, dir } = useI18n();

  return (
    <DropdownMenu dir={dir}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label={t("تغییر زبان")}>
          <Languages className="h-[1.2rem] w-[1.2rem]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {LOCALES.map((code) => (
          <DropdownMenuItem
            key={code}
            onClick={() => setLocale(code)}
            className="gap-2"
          >
            <span className="flex-1">{LOCALE_LABELS[code]}</span>
            {code === locale && (
              <Check className="h-4 w-4" aria-hidden="true" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default LanguageSwitcher;
