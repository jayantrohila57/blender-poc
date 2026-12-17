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
import { PanelRightIcon } from "lucide-react"

export function ShellSecondarySidebar() {
  return (
    <Sidebar collapsible="icon" side="right" variant="inset">
      <SidebarHeader className={cn(SHELL_SIDEBAR_HEADER_CLASS, "justify-end")}>
        <ShellSidebarTrigger side="right" />
      </SidebarHeader>
      <SidebarContent className="items-center justify-center p-2">
        <PanelRightIcon className="text-muted-foreground size-5 shrink-0" />
        <span className="text-muted-foreground truncate text-xs group-data-[collapsible=icon]:hidden">
          Panel
        </span>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
