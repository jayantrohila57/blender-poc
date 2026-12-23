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

type ShellLabLayoutProps = Readonly<{
  children: ReactNode
  extraNavItems?: readonly ShellSidebarNavItem[]
  insetTitle: string
  sidebarAppLabel: string
  footerCaption: string
}>

/** Left app sidebar + center inset; lab routes supply inspectors inside the viewport. */
export function ShellLabLayout({
  children,
  extraNavItems,
  insetTitle,
  sidebarAppLabel,
  footerCaption,
}: ShellLabLayoutProps) {
  return (
    <TooltipProvider>
      <ShellSidebarProviders
        leftSidebar={
          <ShellAppSidebar
            appLabel={sidebarAppLabel}
            extraNavItems={extraNavItems}
          />
        }
        rightSidebar={null}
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
