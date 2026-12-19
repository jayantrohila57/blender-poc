"use client"

import type { AssetCatalogueEntry } from "@assets/catalogue"
import { cn } from "@workspace/ui/lib/utils"
import { LibraryPreviewViewport } from "./library-preview-viewport"

type LibraryAssetPreviewProps = Readonly<{
  entry: AssetCatalogueEntry
  opacity: number
  compact?: boolean
  lazy?: boolean
  interactive?: boolean
  className?: string
}>

export function LibraryAssetPreview({
  entry,
  opacity,
  compact = false,
  lazy = false,
  interactive = true,
  className,
}: LibraryAssetPreviewProps) {
  if (
    (entry.previewRenderer === "voxel-block" ||
      entry.previewRenderer === "voxel-material") &&
    entry.voxelPreview
  ) {
    return (
      <LibraryPreviewViewport
        voxelPreview={entry.voxelPreview}
        opacity={opacity}
        compact={compact}
        lazy={lazy}
        interactive={interactive}
        className={className}
      />
    )
  }

  if (entry.previewRenderer === "react-component" && entry.Preview) {
    const Preview = entry.Preview
    return (
      <div
        className={cn(
          "flex size-full items-center justify-center p-2",
          className
        )}
      >
        <Preview compact={compact} values={{}} />
      </div>
    )
  }

  return (
    <div
      className={cn(
        "text-muted-foreground flex size-full items-center justify-center p-3 text-center text-xs",
        className
      )}
    >
      Preview contract reserved — not yet implemented.
    </div>
  )
}
