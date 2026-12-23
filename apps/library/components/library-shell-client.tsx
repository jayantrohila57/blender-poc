"use client"

import { assetCatalogueEntryById } from "@assets/catalogue"
import { LibraryShellLayout } from "@features/library"
import { usePathname } from "next/navigation"
import { type ReactNode, useMemo } from "react"
import { APP_SHELL_CHROME } from "@/lib/app-shell-identity"
import { useLibrarySearchStore } from "@/lib/library-search-store"
import { libraryBuildSidebarGroups } from "@/lib/library-sidebar-groups"

type LibraryShellClientProps = Readonly<{
  children: ReactNode
  insetTitle?: string
}>

export function LibraryShellClient({
  children,
  insetTitle = APP_SHELL_CHROME.insetTitle,
}: LibraryShellClientProps) {
  const pathname = usePathname()
  const query = useLibrarySearchStore((state) => state.query)
  const setQuery = useLibrarySearchStore((state) => state.setQuery)
  const sidebarGroups = useMemo(() => libraryBuildSidebarGroups(), [])
  const activeCategorySlug = useMemo(() => {
    if (pathname.startsWith("/c/")) {
      return pathname.slice(3).split("/")[0]
    }
    if (pathname.startsWith("/asset/")) {
      const raw = pathname.replace("/asset/", "")
      const id = decodeURIComponent(raw)
      return assetCatalogueEntryById(id)?.category
    }
    return undefined
  }, [pathname])

  return (
    <LibraryShellLayout
      footerCaption={APP_SHELL_CHROME.footerCaption}
      insetTitle={insetTitle}
      sidebarAppLabel={APP_SHELL_CHROME.sidebarAppLabel}
      sidebarGroups={sidebarGroups}
      searchQuery={query}
      onSearchQueryChange={setQuery}
      activeCategorySlug={activeCategorySlug}
    >
      {children}
    </LibraryShellLayout>
  )
}
