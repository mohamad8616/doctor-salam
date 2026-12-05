import { Session } from "@/lib/types";
import { cn } from "@/lib/utils";
import { User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "../i18n/I18nProvider";
import { isNavItemActive, navItems } from "./Navbar";
import SmallScreenToolbar from "./SmallScreenToolbar";

const SmallNavbar = ({ session }: { session: Session }) => {
  const pathname = usePathname();
  const { t } = useI18n();
  const role = session?.user?.role;
  const dashboardHref = role ? `/${role.toLowerCase()}/dashboard` : "/login";
  const isDashboard =
    isNavItemActive(pathname, "/patient") ||
    isNavItemActive(pathname, "/doctor") ||
    isNavItemActive(pathname, "/admin") ||
    isNavItemActive(pathname, "/dashboard");

  return (
    <>
      {/* Mobile Bottom Navbar */}
      <SmallScreenToolbar />

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/90 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-4 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = isNavItemActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 transition-transform duration-200",
                    isActive && "scale-110"
                  )}
                />
                <span>{t(item.title)}</span>
              </Link>
            );
          })}
          {session ? (
            <Link
              href={dashboardHref}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors",
                isDashboard ? "text-primary" : "text-muted-foreground"
              )}
            >
              <User
                className={cn(
                  "h-5 w-5 transition-transform duration-200",
                  isDashboard && "scale-110"
                )}
              />
              <span>{t("پنل")}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="flex flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground"
            >
              <User className="h-5 w-5" />
              <span>{t("ورود")}</span>
            </Link>
          )}
        </div>
      </nav>

      {/* Spacer for mobile bottom navbar */}
      <div className="h-16 md:hidden" />
    </>
  );
};

export default SmallNavbar;
