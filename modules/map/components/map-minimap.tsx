"use client"

import { useMapCameraViewport } from "@modules/map/hooks/map-use-camera-viewport"
import { useMapPlayerTracking } from "@modules/map/hooks/map-use-player-tracking"
import { useMapRenderLoop } from "@modules/map/hooks/map-use-render-loop"
import type { MapCoverageSize } from "@modules/map/map.types"
import { useMapManager } from "@modules/map/stores/map-manager-context"
import { cn } from "@workspace/ui/lib/utils"
import { useEffect, useMemo, useRef } from "react"

type MapMinimapProps = Readonly<{
  coverage?: MapCoverageSize
  className?: string
  showGrid?: boolean
  embedded?: boolean
  showDiagnostics?: boolean
}>

export function MapMinimap({
  coverage = 20,
  className,
  showGrid = true,
  embedded = false,
  showDiagnostics = false,
}: MapMinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const manager = useMapManager()
  const player = useMapPlayerTracking()
  const cameraViewport = useMapCameraViewport()

  useEffect(() => {
    manager.patchConfiguration({ coverage })
  }, [coverage, manager])

  useEffect(() => {
    manager.setLayerVisible("grid", showGrid)
  }, [manager, showGrid])

  const viewport = useMemo(() => {
    const current = manager.getViewport()
    return {
      ...current,
      coverage,
      followPlayer: true,
      pixelsPerTile: Math.max(4, Math.floor(160 / coverage)),
    }
  }, [coverage, manager])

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
