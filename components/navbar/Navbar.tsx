"use client";

import { authClient } from "@/lib/auth-client";

import { Home, Info, Search } from "lucide-react";

import LargeNavbar from "./LargeNavbar";
import SmallNavbar from "./SmallNavbar";
import { usePathname } from "next/navigation";

// A nav item stays active on its own sub-routes (/find/hospitals etc.).
export const isNavItemActive = (pathname: string | null, href: string) => {
  if (!pathname) return false;
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
};

export const navItems = [
  {
    title: "خانه",
    href: "/",
    icon: Home,
  },
  {
    title: "جستجو",
    href: "/find",
    icon: Search,
  },
  {
    title: "درباره ما",
    href: "/about",
    icon: Info,
  },
];

const Navbar = () => {
  const { data: session } = authClient.useSession();

  const pathname = usePathname();
  const isDashboard =
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/doctor") ||
    pathname?.startsWith("/patient");

  // Don't show navbar in dashboard pages
  if (isDashboard) {
    return null;
  }

  return (
    <>
      {/* Desktop Navbar */}
      <LargeNavbar session={session} />
      <SmallNavbar session={session} />
    </>
  );
};

export default Navbar;
