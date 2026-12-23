"use client"

import type { ShellSidebarNavItem } from "@features/sidebar/shell-settings-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
  SidebarTrigger,
} from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import dynamic from "next/dynamic"
import {
  SHELL_CHROME_HEADER_CLASS,
  SHELL_SIDEBAR_CHROME_OVERRIDE_CLASS,
} from "../../header/src/shell.constants"

const ShellSettingsMenu = dynamic(
  () =>
    import("@features/sidebar/shell-settings-menu").then((module) => ({
      default: module.ShellSettingsMenu,
    })),
  { ssr: false }
)

type ShellAppSidebarProps = Readonly<{
  extraNavItems?: readonly ShellSidebarNavItem[]
  /** App id shown beside the collapse control (e.g. Lab, Library, Play). */
  appLabel: string
}>

export function ShellAppSidebar({
  extraNavItems,
  appLabel,
}: ShellAppSidebarProps) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader
        className={cn(
          SHELL_CHROME_HEADER_CLASS,
          SHELL_SIDEBAR_CHROME_OVERRIDE_CLASS,
          "gap-2"
        )}
      >
        <SidebarTrigger />
        <div
          className="flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:hidden"
          data-slot="shell-app-sidebar-brand"
        >
          <span className="text-sm font-semibold tracking-tight">Cube</span>
          <span className="text-muted-foreground truncate text-xs">
            {appLabel}
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent className="gap-0 p-2">
        <ShellSettingsMenu extraItems={extraNavItems} />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
