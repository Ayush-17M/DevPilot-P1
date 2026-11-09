import { AppShell } from "@/components/layout/app-shell";
import { RepoDashboard } from "@/components/dashboard/repo-dashboard";
import { RequireAuth } from "@/components/providers/require-auth";

export default function DashboardPage() {
  return (
    <RequireAuth>
      <AppShell title="Repositories" description="Track repository health and indexing." hideHeader>
        <RepoDashboard />
      </AppShell>
    </RequireAuth>
  );
}
