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

  const info = describeError(error);

  return (
    <StatusPage
      icon={ICONS[info.kind]}
      title={`خطا در بارگذاری داشبورد: ${info.title}`}
      description={`${info.description} اطلاعات داشبورد شما پاک نشده است؛ فقط این صفحه بارگذاری نشد.`}
      hint={
        <>
          اگر مشکل ادامه داشت، این کد را به پشتیبانی بگویید:
          <span dir="ltr" className="mx-1 font-mono">
            {error.digest ?? "بدون کد"}
          </span>
        </>
      }
      actions={
        <>
          <Button type="button" onClick={reset}>
            <RotateCcw className="ms-2 h-4 w-4" aria-hidden="true" />
            تلاش دوباره
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/">
              <LayoutDashboard className="ms-2 h-4 w-4" aria-hidden="true" />
              صفحه اصلی
            </Link>
          </Button>
          <BackButton />
        </>
      }
    />
  );
}
