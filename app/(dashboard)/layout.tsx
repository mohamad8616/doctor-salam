import { DashboardChrome } from "@/components/dashboard/DashboardChrome";
import { SkipLink } from "@/components/ui/skip-link";
import { getSession } from "@/lib/actions";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

/** Signed-in areas never belong in a search index. */
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  // Scenario 8: signed-out visitor — the login page explains why they landed there.
  if (!session?.session) redirect("/login?reason=login-required");

  const userRole = session.role!;

  return (
    <>
      <SkipLink targetId="dashboard-content" />
      <DashboardChrome role={userRole}>{children}</DashboardChrome>
    </>
  );
}
