"use client"

import { ShellThemeToggle } from "@modules/shell/components/shell-theme-toggle"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarRail,
} from "@workspace/ui/components/sidebar"

export function ShellAppSidebar() {
  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarContent />
      <SidebarFooter>
        <ShellThemeToggle />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
