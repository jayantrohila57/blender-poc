"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import type { ReactNode } from "react"
import {
  SHELL_CHROME_FOOTER_CLASS,
  SHELL_CHROME_HEADER_CLASS,
  SHELL_SIDEBAR_CHROME_OVERRIDE_CLASS,
} from "../../header/src/shell.constants"
import { ShellSidebarTrigger } from "./shell-sidebar-trigger"

type ShellSecondarySidebarProps = Readonly<{
  /** Inspector panels for the right rail (game app supplies module inspectors). */
  children?: ReactNode
}>

export function ShellSecondarySidebar({
  children,
}: ShellSecondarySidebarProps) {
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
        {children}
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
