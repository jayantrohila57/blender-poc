"use client"

import { ShellSidebarTrigger } from "@modules/shell/components/shell-sidebar-trigger"
import { SHELL_SIDEBAR_HEADER_CLASS } from "@modules/shell/shell.constants"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import dynamic from "next/dynamic"

const PlayerInspector = dynamic(
  () =>
    import("@modules/player/components/player-inspector").then((module) => ({
      default: module.PlayerInspector,
    })),
  { ssr: false }
)

export function ShellSecondarySidebar() {
  return (
    <Sidebar collapsible="icon" side="right" variant="inset">
      <SidebarHeader className={cn(SHELL_SIDEBAR_HEADER_CLASS, "justify-end")}>
        <ShellSidebarTrigger side="right" />
      </SidebarHeader>
      <SidebarContent className="gap-0 overflow-y-auto p-3">
        <PlayerInspector />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
