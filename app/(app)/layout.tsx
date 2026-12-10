import "@/app/globals.css";
import { RootShell } from "@/components/layout/root-shell";
import { DashboardChrome } from "@/components/dashboard/DashboardChrome";
import { SkipLink } from "@/components/ui/skip-link";
import { getSession } from "@/lib/actions";
import { getI18n } from "@/lib/i18n/server";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

/** Signed-in areas never belong in a search index. */
export const metadata: Metadata = {
  metadataBase: new URL(absoluteUrl("")),
  robots: { index: false, follow: false, nocache: true },
};

/**
 * Root layout of the signed-in area. These addresses carry no language segment,
 * so the language still comes from the cookie. They read the session, so they
 * are dynamic by nature and gain nothing from prerendering.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  // Scenario 8: signed-out visitor — the login page explains why they landed there.
  if (!session?.session) redirect("/login?reason=login-required");

  const { locale, dir, t } = await getI18n();
  const userRole = session.role!;

  return (
    <RootShell
      locale={locale}
      dir={dir}
      siteName={t(SITE_NAME)}
      siteDescription={t(SITE_DESCRIPTION)}
    >
      <SkipLink targetId="dashboard-content" />
      <DashboardChrome role={userRole}>{children}</DashboardChrome>
    </RootShell>
  );
}
