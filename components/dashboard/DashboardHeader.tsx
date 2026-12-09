"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import LanguageSwitcher from "@/components/i18n/LanguageSwitcher";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { ChevronDown, Home, LogOut, Menu, Settings, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function DashboardHeader({
  onOpenMenu,
}: {
  /** Opens the off-canvas menu on phones; the button is hidden from `md` up. */
  onOpenMenu?: () => void;
}) {
  const { data: session } = authClient.useSession();
  const router = useRouter();
  const { t, dir } = useI18n();

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/login");
  };

  const fullName = session?.user?.name || t("کاربر");

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Full width, so the header lines up with the page content below it
          instead of sitting inside a centred, max-width container. */}
      <div className="flex h-16 w-full items-center justify-between px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={t("منو")}
            onClick={onOpenMenu}
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </Button>
          {/* The title needs about 200px; on a phone the icon buttons win. */}
          <h1 className="hidden truncate text-lg font-bold sm:block sm:text-xl">
            {t("سیستم نوبت دهی آنلاین")}
          </h1>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Always-visible way out of the dashboard, back to the public site. */}
          <Button asChild variant="outline" size="sm">
            <Link href="/" aria-label={t("بازگشت به صفحه اصلی")}>
              <Home className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t("صفحه اصلی")}</span>
            </Link>
          </Button>
          <LanguageSwitcher />
          <ThemeToggle />
          {session?.user && (
            <DropdownMenu dir={dir}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-10 max-w-[16rem] gap-1.5 px-2 font-medium"
                  aria-label={t("حساب کاربری")}
                >
                  <User className="h-4 w-4 shrink-0 sm:hidden" aria-hidden="true" />
                  <span className="hidden truncate sm:inline">{fullName}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {session.user.name || t("کاربر")}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {session.user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="gap-2">
                  <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t("پروفایل")}</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2">
                  <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t("تنظیمات")}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="gap-2" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t("خروج")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}
