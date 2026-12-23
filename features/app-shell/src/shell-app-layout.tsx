"use client"

import type { ShellSidebarNavItem } from "@features/sidebar"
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
  rightSidebar?: ReactNode | null
  extraNavItems?: readonly ShellSidebarNavItem[]
  insetTitle: string
  sidebarAppLabel: string
  footerCaption: string
}>

/**
 * App shell: left/right sidebars and center header/footer frame the inset `children`.
 * Sidebars and header are reserved for persistent chrome; inset swaps per view.
 */
export function ShellAppLayout({
  children,
  leftSidebar,
  rightSidebar,
  extraNavItems,
  insetTitle,
  sidebarAppLabel,
  footerCaption,
}: ShellAppLayoutProps) {
  const resolvedLeft = leftSidebar ?? (
    <ShellAppSidebar appLabel={sidebarAppLabel} extraNavItems={extraNavItems} />
  )
  const resolvedRight =
    rightSidebar === undefined ? <ShellSecondarySidebar /> : rightSidebar

  return (
    <TooltipProvider>
      <ShellSidebarProviders
        leftSidebar={resolvedLeft}
        rightSidebar={resolvedRight}
      >
        <ShellInsetLayout
          footerCaption={footerCaption}
          insetTitle={insetTitle}
        >
          {children}
        </ShellInsetLayout>
      </ShellSidebarProviders>
    </TooltipProvider>
  )
}
