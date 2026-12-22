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
  settingsHref?: string
}>

export function ShellAppSidebar({
  extraNavItems,
  settingsHref,
}: ShellAppSidebarProps) {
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
      <SidebarContent className="gap-0 p-2">
        <ShellSettingsMenu
          extraItems={extraNavItems}
          settingsHref={settingsHref}
        />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
