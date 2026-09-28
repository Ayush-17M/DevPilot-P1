import {
  FolderGit2,
	LayoutGrid,
  Settings,
	type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

export type DashboardNavItem = {
	label?: ReactNode;
	title: string;
	href: string;
	icon: LucideIcon;
  exact?: boolean;
};

export type DashboardNavGroup = {
	title: string;
	items: DashboardNavItem[];
};

export const dashboardNavGroups: DashboardNavGroup[] = [
	{
		title: "Workspace",
		items: [
      {
				title: "Dashboard",
				href: "/dashboard/overview",
				icon: LayoutGrid,
			},
			{
				title: "Repositories",
				href: "/dashboard",
				icon: FolderGit2,
        exact: true,
			},
		],
	},
  {
		title: "Account",
    items: [
      {
        title: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
			},
		],
	},
];

export function isDashboardNavActive(
	pathname: string,
	href: string,
	exact = false,
): boolean {
	if (exact) {
		return pathname === href;
	}

	return pathname === href || pathname.startsWith(`${href}/`);
}

// Keep the names currently imported by app-shell.tsx working.
export const dashboardNavGrouts = dashboardNavGroups;
export const isDashbordNavActive = isDashboardNavActive;
