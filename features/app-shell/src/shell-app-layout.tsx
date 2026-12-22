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

const ShellInsetLayout = dynamic(
  () =>
    import("@features/workspace-layout/shell-inset-layout").then((module) => ({
      default: module.ShellInsetLayout,
    })),
  { ssr: false }
)

const ShellSecondarySidebar = dynamic(
  () =>
    import("@features/sidebar/shell-secondary-sidebar").then((module) => ({
      default: module.ShellSecondarySidebar,
    })),
  { ssr: false }
)

type ShellAppLayoutProps = Readonly<{
  /** Inset main stage — game, settings, tutorial, or other full-bleed views. */
  children: ReactNode
  leftSidebar?: ReactNode
  rightSidebar?: ReactNode
  settingsHref?: string
}>

/**
 * App shell: left/right sidebars and center header/footer frame the inset `children`.
 * Sidebars and header are reserved for persistent chrome; inset swaps per view.
 */
export function ShellAppLayout({
  children,
  leftSidebar,
  rightSidebar,
  settingsHref,
}: ShellAppLayoutProps) {
  return (
    <TooltipProvider>
      <ShellSidebarProviders
        leftSidebar={
          leftSidebar ?? <ShellAppSidebar settingsHref={settingsHref} />
        }
        rightSidebar={rightSidebar ?? <ShellSecondarySidebar />}
      >
        <ShellInsetLayout>{children}</ShellInsetLayout>
      </ShellSidebarProviders>
    </TooltipProvider>
  )
}
