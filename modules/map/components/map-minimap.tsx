"use client"

import { useMapCameraViewport } from "@modules/map/hooks/map-use-camera-viewport"
import { useMapPlayerTracking } from "@modules/map/hooks/map-use-player-tracking"
import { useMapRenderLoop } from "@modules/map/hooks/map-use-render-loop"
import { useMapManager } from "@modules/map/stores/map-manager-context"
import type { MapCoverageSize } from "@modules/map/map.types"
import { cn } from "@workspace/ui/lib/utils"
import { useEffect, useMemo, useRef } from "react"

type MapMinimapProps = Readonly<{
  coverage?: MapCoverageSize
  className?: string
  showGrid?: boolean
}>

export function MapMinimap({
  coverage = 20,
  className,
  showGrid = true,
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
      pixelsPerTile: Math.max(
        4,
        Math.floor(160 / coverage)
      ),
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
        "border-border bg-card relative aspect-square w-40 overflow-hidden rounded-md border shadow-sm",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full touch-none"
        aria-label="Minimap"
      />
      {diagnostics ? (
        <output className="text-muted-foreground pointer-events-none absolute bottom-1 right-1 text-[10px]">
          rev {diagnostics.worldRevision}
        </output>
      ) : null}
    </div>
  )
}