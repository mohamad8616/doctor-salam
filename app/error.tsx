"use client";

import {
  AlertTriangle,
  Database,
  Home,
  RotateCcw,
  ShieldAlert,
  WifiOff,
} from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { describeError, type ErrorKind } from "@/lib/error-messages";

const ICONS: Record<ErrorKind, typeof AlertTriangle> = {
  database: Database,
  network: WifiOff,
  forbidden: ShieldAlert,
  unknown: AlertTriangle,
};

// Scenario 2: a page threw while rendering (site-wide).
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const { t } = useI18n();
  const info = describeError(error);

  return (
    <StatusPage
      icon={ICONS[info.kind]}
      title={t(info.title)}
      description={t(info.description)}
      hint={
        <>
          {t("اگر مشکل ادامه داشت، این کد را به پشتیبانی بگویید:")}
          <span dir="ltr" className="mx-1 font-mono">
            {error.digest ?? t("بدون کد")}
          </span>
        </>
      }
      actions={
        <>
          <Button type="button" onClick={reset}>
            <RotateCcw className="ms-2 h-4 w-4" aria-hidden="true" />
            {t("تلاش دوباره")}
          </Button>
          <BackButton />
          <Button variant="ghost" asChild>
            <Link href="/">
              <Home className="ms-2 h-4 w-4" aria-hidden="true" />
              {t("صفحه اصلی")}
            </Link>
          </Button>
        </>
      }
    />
  );
}
