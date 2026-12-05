"use client";

import {
  AlertTriangle,
  Database,
  LayoutDashboard,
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

// Scenario 4: a dashboard page failed while loading its data.
export default function DashboardError({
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
      title={t("خطا در بارگذاری داشبورد: {title}", {
        title: t(info.title),
      })}
      description={t(
        "{description} اطلاعات داشبورد شما پاک نشده است؛ فقط این صفحه بارگذاری نشد.",
        { description: t(info.description) }
      )}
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
          <Button variant="secondary" asChild>
            <Link href="/">
              <LayoutDashboard className="ms-2 h-4 w-4" aria-hidden="true" />
              {t("صفحه اصلی")}
            </Link>
          </Button>
          <BackButton />
        </>
      }
    />
  );
}
