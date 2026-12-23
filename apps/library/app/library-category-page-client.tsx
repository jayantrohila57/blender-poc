"use client"

import {
  assetCatalogueCategoryLabel,
  assetCatalogueSearch,
  type LibraryCategorySlug,
  libraryCategoryBySlug,
} from "@assets/catalogue"
import {
  LibraryAssetGrid,
  LibraryBreadcrumbs,
  LibraryViewToggle,
} from "@features/library"
import { useMemo, useState } from "react"
import { LibraryAssetPreview } from "@/components/library-preview/library-asset-preview"
import { useLibrarySearchStore } from "@/lib/library-search-store"

type LibraryCategoryPageClientProps = Readonly<{
  category: LibraryCategorySlug
}>

function resolveOpacity(
  entry: ReturnType<typeof assetCatalogueSearch>[number]
): number {
  const opacityProp = entry.properties?.find(
    (property) => property.id === "opacity"
  )
  const fromProp = opacityProp?.defaultValue
  if (typeof fromProp === "number") return fromProp
  return entry.voxelPreview?.opacity ?? 1
}

export function LibraryCategoryPageClient({
  category,
}: LibraryCategoryPageClientProps) {
  const query = useLibrarySearchStore((state) => state.query)
  const [view, setView] = useState<"grid" | "list">("grid")
  const meta = libraryCategoryBySlug(category)

  const entries = useMemo(
    () => assetCatalogueSearch(query, { category }),
    [query, category]
  )

  const gridItems = useMemo(
    () =>
      entries.map((entry) => ({
        id: entry.id,
        title: entry.title,
        href: `/asset/${encodeURIComponent(entry.id)}`,
        preview: (
          <LibraryAssetPreview
            entry={entry}
            opacity={resolveOpacity(entry)}
            compact
            lazy
            interactive={false}
            className="size-full"
          />
        ),
      })),
    [entries]
  )

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <header className="border-border shrink-0 space-y-3 border-b px-4 py-3 md:px-6">
        <LibraryBreadcrumbs
          segments={[
            { label: "Library", href: "/" },
            { label: assetCatalogueCategoryLabel(category) },
          ]}
          trailing={<LibraryViewToggle view={view} onViewChange={setView} />}
        />
        <div className="space-y-0.5">
          <h1 className="text-base font-semibold tracking-tight">
            {meta?.label ?? category}
          </h1>
          {meta?.description ? (
            <p className="text-muted-foreground text-sm">{meta.description}</p>
          ) : null}
          <p className="text-muted-foreground text-xs tabular-nums">
            {entries.length} asset{entries.length === 1 ? "" : "s"}
          </p>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6">
        <div className="mx-auto w-full max-w-7xl">
          {entries.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No assets match your search.
            </p>
          ) : (
            <LibraryAssetGrid items={gridItems} view={view} />
          )}
        </div>
      </div>
    </div>
  )
}
