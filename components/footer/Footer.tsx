"use client";

import React, { memo } from "react";
import { useI18n } from "../i18n/I18nProvider";
import BottomBar from "./footer.bottomBar";
import TopGrid from "./footer.TopGrid";

const Footer: React.FC = () => {
  const { dir } = useI18n();

  return (
    <footer
      dir={dir}
      className="relative border-t bg-background text-foreground"
    >
      <div className="container mx-auto px-4 py-12">
        {/* TOP GRID */}
        <TopGrid />

        {/* BOTTOM BAR */}
        <BottomBar />
      </div>
    </footer>
  );
};

export default memo(Footer);
