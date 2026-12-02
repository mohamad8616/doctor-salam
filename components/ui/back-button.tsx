"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "./button";

type BackButtonProps = {
  label?: string;
  /** Where to go when the browser has no previous page (direct visit). */
  fallbackHref?: string;
  variant?: React.ComponentProps<typeof Button>["variant"];
  className?: string;
};

export function BackButton({
  label = "بازگشت به صفحه قبل",
  fallbackHref = "/",
  variant = "outline",
  className,
}: BackButtonProps) {
  const router = useRouter();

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
      <ArrowRight className="ms-2 h-4 w-4" aria-hidden="true" />
      {label}
    </Button>
  );
}
