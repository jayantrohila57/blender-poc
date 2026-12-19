"use client"

import { ShellSidebarProviders } from "@features/sidebar/shell-sidebar-providers"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import dynamic from "next/dynamic"
import type { ReactNode } from "react"

const ShellAppSidebar = dynamic(
  () =>
    import("@features/sidebar/shell-app-sidebar").then((module) => ({
      default: module.ShellAppSidebar,
    })),
  { ssr: false }
)

type ShellLabLayoutProps = Readonly<{
  children: ReactNode
}>

/** App chrome with nav only — lab owns scenario list and inspectors. */
export function ShellLabLayout({ children }: ShellLabLayoutProps) {
  return (
    <TooltipProvider>
      <ShellSidebarProviders leftSidebar={<ShellAppSidebar />}>
        {children}
      </ShellSidebarProviders>
    </TooltipProvider>
  )
}
