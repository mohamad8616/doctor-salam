import { Session } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Stethoscope, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "../Logo";
import { useI18n } from "../i18n/I18nProvider";
import LanguageSwitcher from "../i18n/LanguageSwitcher";
import ModeToggle from "../theme/ThemeToggle";
import { Button } from "../ui/button";
import { isNavItemActive, navItems } from "./Navbar";

const LargeNavbar = ({ session }: { session: Session }) => {
  const pathname = usePathname();
  const role = session?.user?.role;
  const { t } = useI18n();
  return (
    <nav className="sticky inset-x-0 top-0 z-50 hidden items-center justify-between border-b bg-background/80 px-6 py-1 backdrop-blur-md supports-[backdrop-filter]:bg-background/65 md:flex">
      <div className="flex items-center gap-6">
        <Logo />

        <div className="flex items-center gap-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = isNavItemActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 transition-transform duration-200",
                    isActive && "scale-110"
                  )}
                />
                <span>{t(item.title)}</span>
              </Link>
            );
          })}

          {/* Doctors have their own way in, next to About us: sign in and sign
              up in one bordered group. Patients use the pair on the other side. */}
          {!session && (
            <div className="ms-1 flex items-center overflow-hidden rounded-md border text-sm font-medium text-primary">
              <Link
                href="/login"
                className="flex items-center gap-2 px-3 py-2 transition-colors duration-200 hover:bg-primary/10"
              >
                <Stethoscope className="h-4 w-4" />
                <span>{t("ورود پزشکان")}</span>
              </Link>
              <span aria-hidden className="h-4 w-px bg-border" />
              <Link
                href="/register?role=doctor"
                className="px-3 py-2 transition-colors duration-200 hover:bg-primary/10"
              >
                {t("ثبت‌نام پزشکان")}
              </Link>
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <LanguageSwitcher />
        <ModeToggle />

        {session ? (
          <Link href={`/${role?.toLowerCase()}/dashboard`}>
            <Button variant="outline" size="sm">
              <User className="me-2 h-4 w-4" />
              {t("پنل کاربری")}
            </Button>
          </Link>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                {t("ورود")}
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">{t("ثبت نام")}</Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default LargeNavbar;
