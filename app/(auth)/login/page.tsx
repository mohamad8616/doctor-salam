import { LoginForm } from "@/components/auth/login/LoginForm";
import { getI18n } from "@/lib/i18n/server";
import { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t("ورود"),
    description: t("ورود به سیستم نوبت دهی آنلاین"),
  };
}

const NOTICES: Record<string, string> = {
  "login-required": "برای دیدن داشبورد ابتدا وارد حساب خود شوید",
  "session-expired": "نشست شما منقضی شده است. لطفا دوباره وارد شوید",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const { t } = await getI18n();
  const noticeKey = reason ? NOTICES[reason] : undefined;
  const notice = noticeKey ? t(noticeKey) : undefined;

  return (
    <div className="container flex h-screen w-screen flex-col items-center justify-center">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6">
        <LoginForm notice={notice} />
      </div>
    </div>
  );
}
