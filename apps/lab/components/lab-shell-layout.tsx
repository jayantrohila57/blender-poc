"use client"

import { ShellSidebarProviders } from "@features/sidebar/shell-sidebar-providers"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import dynamic from "next/dynamic"
import type { ReactNode } from "react"
import { LAB_PRIMARY_NAV_ITEMS } from "@/constants/lab-primary-nav"

const ShellAppSidebar = dynamic(
  () =>
    import("@features/sidebar/shell-app-sidebar").then((module) => ({
      default: module.ShellAppSidebar,
    })),
  { ssr: false }
)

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
