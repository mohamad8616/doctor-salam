"use client";

import { useState } from "react";
import { DashboardHeader } from "./DashboardHeader";
import { Sidebar } from "./Sidebar";

/**
 * Header + sidebar + page area for every dashboard. The sidebar is a fixed
 * 16rem column from `md` up; below that it becomes an off-canvas drawer that
 * the header's menu button opens, so a phone gets the full width for content
 * instead of a 256px menu.
 *
 * The drawer closes on a menu link, on Escape, on the backdrop and on its close
 * button (see `Sidebar`).
 */
export function DashboardChrome({
  role,
  children,
}: {
  role: string;
  children: React.ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex h-screen flex-col">
      <DashboardHeader onOpenMenu={() => setMenuOpen(true)} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          role={role}
          mobileOpen={menuOpen}
          onClose={() => setMenuOpen(false)}
        />
        <main
          id="dashboard-content"
          tabIndex={-1}
          className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
