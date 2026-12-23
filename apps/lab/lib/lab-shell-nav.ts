import type { ShellSidebarNavItem } from "@features/sidebar"
import { FlaskConicalIcon, LayoutDashboardIcon, MapIcon } from "lucide-react"

export const LAB_SHELL_NAV_ITEMS: readonly ShellSidebarNavItem[] = [
  {
    href: "/",
    label: "Overview",
    tooltip: "Engine dashboard",
    icon: LayoutDashboardIcon,
  },
  {
    href: "/playground",
    label: "Playground",
    tooltip: "Scenario runner",
    icon: FlaskConicalIcon,
  },
  {
    href: "/map",
    label: "Map",
    tooltip: "Map lab",
    icon: MapIcon,
  },
] as const
