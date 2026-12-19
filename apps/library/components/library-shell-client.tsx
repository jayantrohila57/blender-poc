"use client"

import { assetCatalogueEntryById } from "@assets/catalogue"
import { LibraryShellLayout } from "@features/library"
import dynamic from "next/dynamic"
import { usePathname } from "next/navigation"
import { type ReactNode, useMemo } from "react"
import { APP_SHELL_CHROME } from "@/lib/app-shell-identity"
import { useLibrarySearchStore } from "@/lib/library-search-store"
import { libraryBuildSidebarGroups } from "@/lib/library-sidebar-groups"

const sidebarGroups = libraryBuildSidebarGroups()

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
    <div className="flex h-full min-h-0 flex-1 flex-col">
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
    </div>
  )
}

export const LibraryShellClientLazy = dynamic(
  async () => ({ default: LibraryShellClient }),
  {
    ssr: false,
    loading: () => (
      <output
        className="bg-background block min-h-svh w-full"
        aria-busy="true"
        aria-label="Loading library shell"
      />
    ),
  }
)
