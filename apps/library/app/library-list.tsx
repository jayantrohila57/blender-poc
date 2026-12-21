import type { AssetCatalogueEntry } from "@assets/catalogue"
import Link from "next/link"
import {
  assetHref,
  libraryCategories,
  libraryCategory,
  libraryMatches,
} from "./library-data"

export function LibraryList({
  title,
  description,
  entries,
  query,
  path,
}: {
  title: string
  description: string
  entries: readonly AssetCatalogueEntry[]
  query: string
  path: string
}) {
  const filtered = entries.filter((entry) => libraryMatches(entry, query))
  const from = `${path}${query ? `?q=${encodeURIComponent(query)}` : ""}`
  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6 sm:p-10">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="text-muted-foreground text-sm">{description}</p>
      </header>
      <form action={path}>
        <label className="sr-only" htmlFor="library-filter">
          Search {title}
        </label>
        <input
          id="library-filter"
          name="q"
          defaultValue={query}
          placeholder="Search assets…"
          className="border-input bg-background focus-visible:ring-ring h-9 w-full max-w-sm rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
        />
        <button className="ml-2 text-sm underline" type="submit">
          Search
        </button>
      </form>
      {filtered.length === 0 ? (
        <p role="status" className="text-muted-foreground py-8 text-sm">
          No assets found. Try a different search.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((entry) => {
            const swatch = entry.properties?.find(
              (p) => p.id === "swatch"
            )?.defaultValue
            return (
              <li key={entry.id}>
                <Link
                  href={assetHref(entry.id, from)}
                  className="hover:bg-muted/40 focus-visible:ring-ring flex h-full gap-4 rounded-lg border p-4 focus-visible:ring-2"
                >
                  <div
                    className="bg-muted size-12 shrink-0 rounded-md border"
                    style={
                      typeof swatch === "string"
                        ? { backgroundColor: swatch }
                        : undefined
                    }
                  />
                  <div className="min-w-0">
                    <p className="font-medium capitalize">{entry.title}</p>
                    <p className="text-muted-foreground mt-1 text-xs">
                      {
                        libraryCategories.find(
                          (c) => c.id === libraryCategory(entry)
                        )?.label
                      }{" "}
                      ·{" "}
                      {entry.id.startsWith("ui:")
                        ? "Metadata only"
                        : "Swatch preview"}
                    </p>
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
