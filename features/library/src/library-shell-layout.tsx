"use client"

import { ShellSidebarProviders } from "@features/sidebar/shell-sidebar-providers"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import dynamic from "next/dynamic"
import type { ReactNode } from "react"
import type { LibrarySidebarGroupItem } from "./library-catalog-sidebar"

const LibraryCatalogSidebar = dynamic(
  () =>
    import("./library-catalog-sidebar").then((module) => ({
      default: module.LibraryCatalogSidebar,
    })),
  { ssr: false }
)

const LibraryInsetLayout = dynamic(
  () =>
    import("./library-inset-layout").then((module) => ({
      default: module.LibraryInsetLayout,
    })),
  { ssr: false }
)

type LibraryShellLayoutProps = Readonly<{
  children: ReactNode
  insetTitle: string
  footerCaption: string
  sidebarAppLabel: string
  sidebarGroups: readonly LibrarySidebarGroupItem[]
  searchQuery: string
  onSearchQueryChange: (value: string) => void
  activeCategorySlug?: string
}>

export function LibraryShellLayout({
  children,
  insetTitle,
  footerCaption,
  sidebarAppLabel,
  sidebarGroups,
  searchQuery,
  onSearchQueryChange,
  activeCategorySlug,
}: LibraryShellLayoutProps) {
  return (
    <TooltipProvider>
      <ShellSidebarProviders
        leftSidebar={
          <LibraryCatalogSidebar
            appLabel={sidebarAppLabel}
            groups={sidebarGroups}
            searchQuery={searchQuery}
            onSearchQueryChange={onSearchQueryChange}
            activeCategorySlug={activeCategorySlug}
          />
        }
        rightSidebar={null}
      >
        <LibraryInsetLayout
          footerCaption={footerCaption}
          insetTitle={insetTitle}
        >
          {children}
        </LibraryInsetLayout>
      </ShellSidebarProviders>
    </TooltipProvider>
  )
}
