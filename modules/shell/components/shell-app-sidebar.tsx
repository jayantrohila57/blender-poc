"use client"

import {
  SHELL_CHROME_FOOTER_CLASS,
  SHELL_CHROME_HEADER_CLASS,
  SHELL_SIDEBAR_CHROME_OVERRIDE_CLASS,
} from "@modules/shell/shell.constants"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarTrigger,
} from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import dynamic from "next/dynamic"

const ShellSettingsMenu = dynamic(
  () =>
    import("@modules/shell/components/shell-settings-menu").then((module) => ({
      default: module.ShellSettingsMenu,
    })),
  { ssr: false }
)

export function ShellAppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader
        className={cn(
          SHELL_CHROME_HEADER_CLASS,
          SHELL_SIDEBAR_CHROME_OVERRIDE_CLASS
        )}
      >
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent />
      <SidebarFooter
        className={cn(
          SHELL_CHROME_FOOTER_CLASS,
          SHELL_SIDEBAR_CHROME_OVERRIDE_CLASS
        )}
      >
        <ShellSettingsMenu />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
