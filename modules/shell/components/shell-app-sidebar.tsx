"use client"

import { ShellThemeToggle } from "@modules/shell/components/shell-theme-toggle"
import { SHELL_SIDEBAR_HEADER_CLASS } from "@modules/shell/shell.constants"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarTrigger,
} from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"

export function ShellAppSidebar() {
  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className={cn(SHELL_SIDEBAR_HEADER_CLASS)}>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent />
      <SidebarFooter>
        <ShellThemeToggle />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
