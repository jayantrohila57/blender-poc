"use client"

import type { ShellSidebarNavItem } from "@features/sidebar"
import dynamic from "next/dynamic"
import type { ReactNode } from "react"

const ShellAppLayout = dynamic(
  () =>
    import("./shell-app-layout").then((module) => ({
      default: module.ShellAppLayout,
    })),
  {
    ssr: false,
    loading: () => (
      <output
        className="bg-background block min-h-svh w-full"
        aria-busy="true"
        aria-label="Loading application shell"
      />
    ),
  }
)

type ShellPageClientProps = Readonly<{
  children: ReactNode
  extraNavItems?: readonly ShellSidebarNavItem[]
  insetTitle: string
  sidebarAppLabel: string
  footerCaption: string
  /** When false, hide the empty game inspector rail (library, lab settings). */
  showRightSidebar?: boolean
}>

export function ShellPageClient({
  children,
  extraNavItems,
  insetTitle,
  sidebarAppLabel,
  footerCaption,
  showRightSidebar = false,
}: ShellPageClientProps) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <ShellAppLayout
        extraNavItems={extraNavItems}
        footerCaption={footerCaption}
        insetTitle={insetTitle}
        rightSidebar={showRightSidebar ? undefined : null}
        sidebarAppLabel={sidebarAppLabel}
      >
        {children}
      </ShellAppLayout>
    </div>
  )
}
