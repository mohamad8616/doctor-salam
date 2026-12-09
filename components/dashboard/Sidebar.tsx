"use client";

import { useEffect } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { LogOut, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  adminMenuItems,
  doctorMenuItems,
  patientMenuItems,
} from "./Dashboard.userItems";

/**
 * Dashboard menu. From `md` up it is a fixed column beside the page. Below that
 * it is a drawer (`mobileOpen`) that slides in over the content, with a
 * backdrop and a close button.
 */
export function Sidebar({
  role,
  mobileOpen = false,
  onClose,
}: {
  role: string;
  mobileOpen?: boolean;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();

  const menuItems =
    role === "ADMIN"
      ? adminMenuItems
      : role === "DOCTOR"
      ? doctorMenuItems
      : patientMenuItems;

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/login");
  };

  // Escape closes the drawer, like any other dialog.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, onClose]);

  const links = (
    <nav className="flex-1 space-y-1 overflow-y-auto p-4">
      {menuItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClose}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{t(item.title)}</span>
          </Link>
        );
      })}
    </nav>
  );

  const logout = (
    <div className="border-t p-4">
      <Button
        variant="ghost"
        className="w-full justify-start"
        onClick={handleLogout}
      >
        <LogOut className="me-2 h-4 w-4" />
        {t("خروج")}
      </Button>
    </div>
  );

  return (
    <>
      {/* Desktop column */}
      <div className="hidden h-full w-64 flex-col border-e bg-card lg:flex">
        <div className="flex h-16 items-center border-b px-6">
          <h2 className="text-lg font-semibold">{t("منو")}</h2>
        </div>
        {links}
        {logout}
      </div>

      {/* Phone drawer */}
      <div
        className={cn("fixed inset-0 z-50 lg:hidden", !mobileOpen && "pointer-events-none")}
        aria-hidden={!mobileOpen}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label={t("بستن")}
          onClick={onClose}
          className={cn(
            "absolute inset-0 cursor-pointer bg-foreground/40 transition-opacity duration-200",
            mobileOpen ? "opacity-100" : "opacity-0"
          )}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("منو")}
          className={cn(
            "absolute inset-y-0 start-0 flex w-72 max-w-[85%] flex-col bg-card shadow-2xl transition-transform duration-300 ease-out",
            mobileOpen
              ? "translate-x-0"
              : "ltr:-translate-x-full rtl:translate-x-full"
          )}
        >
          <div className="flex h-16 items-center justify-between border-b px-4">
            <h2 className="text-lg font-semibold">{t("منو")}</h2>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("بستن")}
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          {links}
          {logout}
        </div>
      </div>
    </>
  );
}
