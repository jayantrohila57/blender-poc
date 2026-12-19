"use client"

import { cn } from "@workspace/ui/lib/utils"
import Link from "next/link"
import type { ReactNode } from "react"

export type LibraryAssetGridItem = Readonly<{
  id: string
  title: string
  href: string
  preview: ReactNode
}>

type LibraryAssetGridProps = Readonly<{
  items: readonly LibraryAssetGridItem[]
  view: "grid" | "list"
}>

export function LibraryAssetGrid({ items, view }: LibraryAssetGridProps) {
  if (view === "list") {
    return (
      <ul className="divide-border flex flex-col divide-y rounded-lg border">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              className="hover:bg-muted/40 flex items-center gap-4 p-3 transition-colors"
            >
              <div className="bg-muted/30 size-14 shrink-0 overflow-hidden rounded-md border">
                {item.preview}
              </div>
              <span className="text-sm font-medium">{item.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            href={item.href}
            className={cn(
              "border-border hover:bg-muted/40 block overflow-hidden rounded-lg border transition-colors"
            )}
          >
            <div className="bg-muted/20 relative aspect-square overflow-hidden border-b">
              {item.preview}
            </div>
            <p className="truncate px-3 py-2 text-sm font-medium">
              {item.title}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  )
}
