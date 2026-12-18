"use client"

import { ShellSidebarProviders } from "@modules/shell/components/shell-sidebar-providers"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import dynamic from "next/dynamic"
import type { ReactNode } from "react"

const ShellAppSidebar = dynamic(
  () =>
    import("@modules/shell/components/shell-app-sidebar").then((module) => ({
      default: module.ShellAppSidebar,
    })),
  { ssr: false }
)

const ShellInsetLayout = dynamic(
  () =>
    import("@modules/shell/components/shell-inset-layout").then((module) => ({
      default: module.ShellInsetLayout,
    })),
  { ssr: false }
)

const ShellSecondarySidebar = dynamic(
  () =>
    import("@modules/shell/components/shell-secondary-sidebar").then(
      (module) => ({
        default: module.ShellSecondarySidebar,
      })
    ),
  { ssr: false }
)

type ShellAppLayoutProps = Readonly<{
  /** Inset main stage — game, settings, tutorial, or other full-bleed views. */
  children: ReactNode
}>

/**
 * App shell: left/right sidebars and center header/footer frame the inset `children`.
 * Sidebars and header are reserved for persistent chrome; inset swaps per view.
 */
export function ShellAppLayout({ children }: ShellAppLayoutProps) {
  return (
    <TooltipProvider>
      <ShellSidebarProviders
        leftSidebar={<ShellAppSidebar />}
        rightSidebar={<ShellSecondarySidebar />}
      >
        <ShellInsetLayout>{children}</ShellInsetLayout>
      </ShellSidebarProviders>
    </TooltipProvider>
  )
}
