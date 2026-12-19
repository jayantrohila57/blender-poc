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
          />
        ),
      })),
    [entries]
  )

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 overflow-y-auto p-4 md:p-6">
      <LibraryBreadcrumbs
        segments={[
          { label: "Library", href: "/c/blocks" },
          { label: assetCatalogueCategoryLabel(category) },
        ]}
        trailing={<LibraryViewToggle view={view} onViewChange={setView} />}
      />
      <header className="space-y-1">
        <h1 className="text-lg font-semibold tracking-tight">
          {meta?.label ?? category}
        </h1>
        {meta?.description ? (
          <p className="text-muted-foreground text-sm">{meta.description}</p>
        ) : null}
        <p className="text-muted-foreground text-xs tabular-nums">
          {entries.length} asset{entries.length === 1 ? "" : "s"}
        </p>
      </header>
      {entries.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No assets match your search.
        </p>
      ) : (
        <LibraryAssetGrid items={gridItems} view={view} />
      )}
    </div>
  )
}
