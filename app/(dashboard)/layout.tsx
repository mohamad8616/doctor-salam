import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { SkipLink } from "@/components/ui/skip-link";
import { getSession } from "@/lib/actions";
import { redirect } from "next/navigation";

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
    <div className="flex h-screen flex-col">
      <SkipLink targetId="dashboard-content" />
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar role={userRole} />
        <main
          id="dashboard-content"
          tabIndex={-1}
          className="flex-1 overflow-y-auto p-6"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
