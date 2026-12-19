"use client"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import {
  BoxIcon,
  Grid3x3Icon,
  Maximize2Icon,
  Minimize2Icon,
  RotateCcwIcon,
} from "lucide-react"

export type LibraryPreviewToolbarState = Readonly<{
  showGrid: boolean
  orthographic: boolean
  fullscreen: boolean
}>

type LibraryPreviewToolbarProps = Readonly<{
  state: LibraryPreviewToolbarState
  onToggleGrid: () => void
  onToggleProjection: () => void
  onReset: () => void
  onToggleFullscreen: () => void
  className?: string
}>

export function LibraryPreviewToolbar({
  state,
  onToggleGrid,
  onToggleProjection,
  onReset,
  onToggleFullscreen,
  className,
}: LibraryPreviewToolbarProps) {
  return (
    <div
      className={cn(
        "bg-background/80 absolute top-2 right-2 z-10 flex gap-1 rounded-md border p-1 backdrop-blur-sm",
        className
      )}
    >
      <Button
        type="button"
        size="icon-sm"
        variant={state.showGrid ? "secondary" : "ghost"}
        onClick={onToggleGrid}
        aria-pressed={state.showGrid}
        aria-label="Toggle grid"
      >
        <Grid3x3Icon className="size-4" />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant={state.orthographic ? "secondary" : "ghost"}
        onClick={onToggleProjection}
        aria-pressed={state.orthographic}
        aria-label="Toggle orthographic camera"
      >
        <BoxIcon className="size-4" />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        onClick={onReset}
        aria-label="Reset camera"
      >
        <RotateCcwIcon className="size-4" />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        onClick={onToggleFullscreen}
        aria-label={state.fullscreen ? "Exit fullscreen" : "Fullscreen preview"}
      >
        {state.fullscreen ? (
          <Minimize2Icon className="size-4" />
        ) : (
          <Maximize2Icon className="size-4" />
        )}
      </Button>
    </div>
  )
}
