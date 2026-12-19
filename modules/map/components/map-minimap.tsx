"use client"

import { useMapCameraViewport } from "@modules/map/hooks/map-use-camera-viewport"
import { useMapPlayerTracking } from "@modules/map/hooks/map-use-player-tracking"
import { useMapRenderLoop } from "@modules/map/hooks/map-use-render-loop"
import type { MapCoverageSize } from "@modules/map/map.types"
import { useMapManager } from "@modules/map/stores/map-manager-context"
import { mapPixelsPerTileForBoxSize } from "@modules/map/utils/map-coordinates"
import { cn } from "@workspace/ui/lib/utils"
import { useEffect, useMemo, useRef, useState } from "react"

type MapMinimapProps = Readonly<{
  coverage?: MapCoverageSize
  className?: string
  showGrid?: boolean
  embedded?: boolean
  showDiagnostics?: boolean
}>

const MAP_MINIMAP_GRID_MIN_TILE_PX = 7

export function MapMinimap({
  coverage = 20,
  className,
  showGrid = true,
  embedded = false,
  showDiagnostics = false,
}: MapMinimapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [boxPx, setBoxPx] = useState(0)
  const manager = useMapManager()
  const player = useMapPlayerTracking()
  const cameraViewport = useMapCameraViewport()

  useEffect(() => {
    manager.patchConfiguration({ coverage })
  }, [coverage, manager])

  useEffect(() => {
    const node = containerRef.current
    if (!node) return
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const next = Math.min(entry.contentRect.width, entry.contentRect.height)
      setBoxPx(Math.round(next))
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const pixelsPerTile = useMemo(
    () =>
      boxPx > 0
        ? mapPixelsPerTileForBoxSize(boxPx, coverage)
        : mapPixelsPerTileForBoxSize(168, coverage),
    [boxPx, coverage]
  )

  const gridVisible = showGrid && pixelsPerTile >= MAP_MINIMAP_GRID_MIN_TILE_PX

  useEffect(() => {
    manager.setLayerVisible("grid", gridVisible)
  }, [gridVisible, manager])

  const viewport = useMemo(() => {
    const current = manager.getViewport()
    return {
      ...current,
      coverage,
      followPlayer: true,
      pixelsPerTile,
    }
  }, [coverage, manager, pixelsPerTile])

  const diagnostics = useMapRenderLoop({
    canvasRef,
    buildRequest: () => ({
      viewport,
      player,
      cameraViewport,
      selectedMarkerId: null,
    }),
  })

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative aspect-square overflow-hidden rounded-sm",
        embedded
          ? "border-border/70 bg-background/85 border shadow-sm backdrop-blur-sm"
          : "border-border bg-card w-40 rounded-md border shadow-sm",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full touch-none"
        aria-label="Minimap"
      />
      {showDiagnostics && diagnostics ? (
        <output className="text-muted-foreground pointer-events-none absolute right-1 bottom-1 text-[10px]">
          rev {diagnostics.worldRevision}
        </output>
      ) : null}
    </div>
  )
}
