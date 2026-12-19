"use client"

import {
  ASSET_CATALOGUE_CATEGORIES,
  ASSET_CATALOGUE_ENTRIES,
  type AssetCatalogueCategoryId,
} from "@assets/catalogue"
import { ShellPageClient } from "@features/app-shell"
import { Badge } from "@workspace/ui/components/badge"
import { Input } from "@workspace/ui/components/input"
import Link from "next/link"
import { useMemo, useState } from "react"

export function LibraryHomeClient() {
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return ASSET_CATALOGUE_ENTRIES
    return ASSET_CATALOGUE_ENTRIES.filter(
      (entry) =>
        entry.title.toLowerCase().includes(needle) ||
        entry.id.includes(needle) ||
        entry.description.toLowerCase().includes(needle) ||
        (entry.tags?.some((tag) => tag.includes(needle)) ?? false)
    )
  }, [query])

  return (
    <ShellPageClient>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 overflow-y-auto p-6">
        <header className="space-y-2">
          <p className="text-muted-foreground text-sm">Asset Library</p>
          <h1 className="text-2xl font-semibold tracking-tight">Catalogue</h1>
          <p className="text-muted-foreground max-w-2xl text-sm">
            Visual definitions and UI compositions shared by Game, Lab, and
            Library. Behaviour remains in modules.
          </p>
          <Input
            className="max-w-md"
            placeholder="Search assets…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search catalogue"
          />
        </header>

        {(Object.keys(ASSET_CATALOGUE_CATEGORIES) as AssetCatalogueCategoryId[])
          .map((categoryId) => {
            const meta = ASSET_CATALOGUE_CATEGORIES[categoryId]
            const entries = filtered.filter(
              (entry) => entry.category === categoryId
            )
            if (entries.length === 0) return null
            return (
              <section key={categoryId} className="space-y-3">
                <div>
                  <h2 className="text-lg font-medium">{meta.label}</h2>
                  <p className="text-muted-foreground text-sm">
                    {meta.description}
                  </p>
                </div>
                <ul className="grid gap-3 md:grid-cols-2">
                  {entries.map((entry) => (
                    <li key={entry.id}>
                      <Link
                        className="border-border hover:bg-muted/40 block rounded-lg border p-4 transition-colors"
                        href={`/assets/${encodeURIComponent(entry.id)}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-medium">{entry.title}</p>
                          <Badge variant="secondary">{entry.category}</Badge>
                        </div>
                        <p className="text-muted-foreground mt-1 text-sm">
                          {entry.description}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })
          .filter(Boolean)}
      </div>
    </ShellPageClient>
  )
}
