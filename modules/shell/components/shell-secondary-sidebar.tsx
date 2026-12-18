"use client"

import { ShellSidebarTrigger } from "@modules/shell/components/shell-sidebar-trigger"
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
} from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import dynamic from "next/dynamic"

const ShellSecondaryInspectors = dynamic(
  () =>
    import("@modules/shell/components/shell-secondary-inspectors").then(
      (module) => ({
        default: module.ShellSecondaryInspectors,
      })
    ),
  { ssr: false }
)

export function ShellSecondarySidebar() {
  return (
    <Sidebar collapsible="icon" side="right">
      <SidebarHeader
        className={cn(
          SHELL_CHROME_HEADER_CLASS,
          SHELL_SIDEBAR_CHROME_OVERRIDE_CLASS,
          "justify-end"
        )}
      >
        <ShellSidebarTrigger side="right" />
      </SidebarHeader>
      <SidebarContent className="gap-0 overflow-y-auto p-3">
        <ShellSecondaryInspectors />
      </SidebarContent>
      <SidebarFooter
        aria-hidden
        className={cn(
          SHELL_CHROME_FOOTER_CLASS,
          SHELL_SIDEBAR_CHROME_OVERRIDE_CLASS
        )}
      />
      <SidebarRail />
    </Sidebar>
  )
}
