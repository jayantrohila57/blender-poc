import type { ShellSidebarNavItem } from "@features/sidebar/shell-settings-menu"
import {
  FlaskConicalIcon,
  Gamepad2Icon,
  LayoutDashboardIcon,
  MapIcon,
  SparklesIcon,
  TreePineIcon,
  UserRoundIcon,
} from "lucide-react"

export const LAB_PRIMARY_NAV_ITEMS: readonly ShellSidebarNavItem[] = [
  {
    href: "/",
    label: "Overview",
    tooltip: "Lab overview",
    icon: LayoutDashboardIcon,
  },
  {
    href: "/game-prototype/play",
    label: "Game prototype",
    tooltip: "Integrated playable prototype",
    icon: Gamepad2Icon,
    activePathPrefix: "/game-prototype",
  },
  {
    href: "/player/movement",
    label: "Player",
    tooltip: "Movement, abilities and procedural animations",
    icon: UserRoundIcon,
    activePathPrefix: "/player",
  },
  {
    href: "/playground",
    label: "Playground",
    tooltip: "Scenario playground",
    icon: FlaskConicalIcon,
  },
  {
    href: "/map",
    label: "Map lab",
    tooltip: "Minimap workspace",
    icon: MapIcon,
  },
  {
    href: "/abilities",
    label: "Abilities",
    tooltip: "Ability manager lab",
    icon: SparklesIcon,
  },
  {
    href: "/environment",
    label: "Environment",
    tooltip: "Environment generator lab",
    icon: TreePineIcon,
  },
] as const
