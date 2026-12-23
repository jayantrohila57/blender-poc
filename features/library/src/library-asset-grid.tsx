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

function LibraryAssetGridPreviewSlot({
  children,
  className,
}: Readonly<{ children: ReactNode; className?: string }>) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div className="pointer-events-none absolute inset-0">{children}</div>
    </div>
  )
}

export function LibraryAssetGrid({ items, view }: LibraryAssetGridProps) {
  if (view === "list") {
    return (
      <ul className="divide-border m-0 flex list-none flex-col divide-y rounded-lg border p-0">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              className="hover:bg-muted/40 flex items-center gap-4 p-3 transition-colors"
            >
              <LibraryAssetGridPreviewSlot className="bg-muted/30 size-14 shrink-0 rounded-md border">
                {item.preview}
              </LibraryAssetGridPreviewSlot>
              <span className="min-w-0 text-sm font-medium">{item.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <ul
      className={cn(
        "m-0 grid list-none gap-3 p-0",
        "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      )}
    >
      {items.map((item) => (
        <li key={item.id} className="min-w-0">
          <Link
            href={item.href}
            className="border-border hover:bg-muted/40 block overflow-hidden rounded-lg border transition-colors"
          >
            <LibraryAssetGridPreviewSlot className="bg-muted/20 aspect-square w-full border-b">
              {item.preview}
            </LibraryAssetGridPreviewSlot>
            <p className="truncate px-2.5 py-2 text-sm font-medium">
              {item.title}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  )
}
