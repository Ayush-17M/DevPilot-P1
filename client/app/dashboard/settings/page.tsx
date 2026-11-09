import { AppShell } from "@/components/layout/app-shell";
import { SettingDashboard } from "@/components/dashboard/setting-dashboard";
import { RequireAuth } from "@/components/providers/require-auth";

export default function DashboardSettingsPage() {
  return (
    <RequireAuth>
      <AppShell title="Settings" description="Tune your workspace experience." hideHeader>
        <SettingDashboard />
      </AppShell>
    </RequireAuth>
  );
}
