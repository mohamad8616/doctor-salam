"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useI18n } from "../i18n/I18nProvider";
import { Button } from "./button";

type BackButtonProps = {
  label?: string;
  /** Where to go when the browser has no previous page (direct visit). */
  fallbackHref?: string;
  variant?: React.ComponentProps<typeof Button>["variant"];
  className?: string;
};

export function BackButton({
  label,
  fallbackHref = "/",
  variant = "outline",
  className,
}: BackButtonProps) {
  const router = useRouter();
  const { t } = useI18n();

  return (
    <Button
      type="button"
      variant={variant}
      className={className}
      onClick={() => {
        // history.length > 1 means the user navigated here from somewhere.
        if (window.history.length > 1) {
          router.back();
        } else {
          router.push(fallbackHref);
        }
      }}
    >
      <ArrowRight className="ms-2 h-4 w-4 rtl:rotate-0 ltr:rotate-180" aria-hidden="true" />
      {label ?? t("بازگشت به صفحه قبل")}
    </Button>
  );
}
