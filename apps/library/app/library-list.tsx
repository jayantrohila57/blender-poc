import type { AssetCatalogueEntry } from "@assets/catalogue"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { ArrowUpRightIcon, ComponentIcon, SearchIcon } from "lucide-react"
import Link from "next/link"
import {
  assetHref,
  libraryCategories,
  libraryCategory,
  libraryMatches,
} from "./library-data"
import { LibraryPageHeader } from "./library-page-header"
import { LibraryVoxelThumbnail } from "./library-voxel-thumbnail"

export function LibraryList({
  title,
  description,
  entries,
  query,
  path,
  category = "",
  allowCategory = false,
}: {
  title: string
  description: string
  entries: readonly AssetCatalogueEntry[]
  query: string
  path: string
  category?: string
  allowCategory?: boolean
}) {
  const selectedCategory = libraryCategories.some(
    (item) => item.id === category
  )
    ? category
    : ""
  const filtered = entries.filter(
    (entry) =>
      libraryMatches(entry, query) &&
      (!selectedCategory || libraryCategory(entry) === selectedCategory)
  )
  const params = new URLSearchParams()
  if (query) params.set("q", query)
  if (selectedCategory) params.set("category", selectedCategory)
  const from = `${path}${params.size ? `?${params}` : ""}`
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-6 sm:p-10">
      <LibraryPageHeader title={title} description={description} />
      <form
        action={path}
        className="flex flex-wrap items-end gap-3 border-b pb-6"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:min-w-64">
          <label
            className="text-muted-foreground text-xs font-medium"
            htmlFor="library-filter"
          >
            Search
          </label>
          <div className="relative">
            <SearchIcon className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
            <Input
              id="library-filter"
              key={query}
              name="q"
              defaultValue={query}
              placeholder="Search assets…"
              className="pl-9"
            />
          </div>
        </div>
        {allowCategory && (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="library-category"
              className="text-muted-foreground text-xs font-medium"
            >
              Category
            </label>
            <select
              id="library-category"
              name="category"
              defaultValue={selectedCategory}
              key={selectedCategory}
              className="border-input bg-background h-9 rounded-md border px-3 text-sm"
            >
              <option value="">All categories</option>
              {libraryCategories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        )}
        <Button type="submit" variant="secondary">
          Apply
        </Button>
        {(query || selectedCategory) && (
          <Button variant="ghost" render={<Link href={path} />}>
            Clear
          </Button>
        )}
      </form>
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-sm" role="status">
          {filtered.length} {filtered.length === 1 ? "asset" : "assets"}
        </p>
      </div>
      {filtered.length === 0 ? (
        <div className="bg-muted/30 flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-16 text-center">
          <p className="font-medium">No assets found</p>
          <p className="text-muted-foreground text-sm">
            Try a different search or clear the filters.
          </p>
          <Button
            variant="outline"
            className="mt-3"
            render={<Link href={path} />}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((entry) => {
            const swatch = entry.properties?.find(
              (property) => property.id === "swatch"
            )?.defaultValue
            const name = libraryCategories.find(
              (item) => item.id === libraryCategory(entry)
            )?.label
            return (
              <li key={entry.id}>
                <Link
                  href={assetHref(entry.id, from)}
                  className="group focus-visible:ring-ring bg-card hover:border-foreground/30 flex h-full flex-col overflow-hidden rounded-xl border transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                  <div className="bg-muted/40 flex aspect-[16/10] items-center justify-center border-b">
                    {typeof swatch === "string" ? (
                      <LibraryVoxelThumbnail
                        assetId={entry.id}
                        color={swatch}
                        opacity={Number(
                          entry.properties?.find(
                            (property) => property.id === "opacity"
                          )?.defaultValue ?? 1
                        )}
                      />
                    ) : (
                      <ComponentIcon className="text-muted-foreground size-9" />
                    )}
                  </div>
                  <div className="flex min-w-0 items-start justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium capitalize">
                        {entry.title}
                      </p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {name} ·{" "}
                        {entry.id.startsWith("ui:")
                          ? entry.id === "ui:shell-workspace"
                            ? "In-context preview"
                            : "Interactive preview"
                          : entry.definition
                            ? "Registered definition"
                            : "Voxel preview"}
                      </p>
                    </div>
                    <ArrowUpRightIcon className="text-muted-foreground size-4 shrink-0" />
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
