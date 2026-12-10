"use client";

import React, { memo } from "react";
import { usePathname } from "next/navigation";
import { useI18n } from "../i18n/I18nProvider";
import BottomBar from "./footer.bottomBar";
import type { FooterBlogCategory, FooterSpecialty } from "./footer.types";
import TopGrid from "./footer.TopGrid";

// Signed-in areas are tools, not pages: they have no footer.
const DASHBOARD_PREFIXES = ["/admin", "/doctor", "/patient", "/dashboard"];

const Footer: React.FC<{
  specialties: FooterSpecialty[];
  healthCategories: FooterBlogCategory[];
}> = ({ specialties, healthCategories }) => {
  const { dir } = useI18n();
  const pathname = usePathname();

  if (
    DASHBOARD_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )
  ) {
    return null;
  }

  return (
    <footer
      dir={dir}
      className="relative border-t bg-background/70 pb-16 text-foreground backdrop-blur-md md:pb-0"
    >
      <div className="container mx-auto px-4 py-12">
        {/* TOP GRID */}
        <TopGrid
          specialties={specialties}
          healthCategories={healthCategories}
        />

        {/* BOTTOM BAR */}
        <BottomBar />
      </div>
    </footer>
  );
};

export default memo(Footer);
