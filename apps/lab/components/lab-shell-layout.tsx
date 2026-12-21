"use client"

import { ShellAppSidebar } from "@features/sidebar/shell-app-sidebar"
import { ShellSidebarProviders } from "@features/sidebar/shell-sidebar-providers"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import type { ReactNode } from "react"
import { LAB_PRIMARY_NAV_ITEMS } from "@/constants/lab-primary-nav"

type LabShellLayoutProps = Readonly<{
  children: ReactNode
}>

/** Lab app chrome with primary navigation and settings. */
export function LabShellLayout({ children }: LabShellLayoutProps) {
  return (
    <TooltipProvider>
      <ShellSidebarProviders
        leftSidebar={<ShellAppSidebar extraNavItems={LAB_PRIMARY_NAV_ITEMS} />}
      >
        {children}
      </ShellSidebarProviders>
    </TooltipProvider>
  )
}
