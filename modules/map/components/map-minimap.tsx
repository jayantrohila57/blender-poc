"use client"

import { useMapCameraViewport } from "@modules/map/hooks/map-use-camera-viewport"
import { useMapPlayerTracking } from "@modules/map/hooks/map-use-player-tracking"
import { useMapRenderLoop } from "@modules/map/hooks/map-use-render-loop"
import { useMapUiPreferences } from "@modules/map/hooks/map-use-ui-preferences"
import { MAP_CONFIGURATION_DEFAULT } from "@modules/map/map.constants"
import type { MapCoverageSize } from "@modules/map/map.types"
import { useMapManager } from "@modules/map/stores/map-manager-context"
import {
  mapPixelsPerTileForBoxSize,
  mapViewportFitFromPlayableBounds,
} from "@modules/map/utils/map-coordinates"
import { worldPeekGameSession } from "@modules/world"
import { cn } from "@workspace/ui/lib/utils"
import { useEffect, useMemo, useRef, useState } from "react"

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
  showGrid = false,
  embedded = false,
  showDiagnostics = false,
}: MapMinimapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [boxPx, setBoxPx] = useState(0)
  const manager = useMapManager()
  const player = useMapPlayerTracking()
  const cameraViewport = useMapCameraViewport()
  const prefs = useMapUiPreferences()

  const effectiveCoverage = useMemo(() => {
    if (prefs.viewportMode === "fit") {
      const session = worldPeekGameSession()
      if (session)
        return mapViewportFitFromPlayableBounds(
          session.bounds,
          boxPx > 0 ? boxPx : 168
        ).coverage
    }
    return prefs.viewportMode === "coverage" ? prefs.coverage : coverage
  }, [boxPx, coverage, prefs.coverage, prefs.viewportMode])

  useEffect(() => {
    manager.patchConfiguration({
      coverage: effectiveCoverage,
      showCardinals: MAP_CONFIGURATION_DEFAULT.showCardinals,
      terrainEdgeOpacity: MAP_CONFIGURATION_DEFAULT.terrainEdgeOpacity,
      layerVisibility: {
        ...MAP_CONFIGURATION_DEFAULT.layerVisibility,
        grid: showGrid && prefs.showDebugOverlays,
        camera: prefs.showDebugOverlays,
        labels: prefs.showDebugOverlays,
      },
    })
  }, [effectiveCoverage, manager, prefs.showDebugOverlays, showGrid])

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
        ? mapPixelsPerTileForBoxSize(boxPx, effectiveCoverage)
        : mapPixelsPerTileForBoxSize(168, effectiveCoverage),
    [boxPx, effectiveCoverage]
  )

  const viewport = useMemo(() => {
    const current = manager.getViewport()
    const base = {
      ...current,
      coverage: effectiveCoverage,
      pixelsPerTile,
    }
    if (prefs.viewportMode === "fit") {
      const session = worldPeekGameSession()
      if (session) {
        return {
          ...base,
          ...mapViewportFitFromPlayableBounds(
            session.bounds,
            boxPx > 0 ? boxPx : 168
          ),
        }
      }
    }
    return { ...base, followPlayer: true as const }
  }, [boxPx, effectiveCoverage, manager, pixelsPerTile, prefs.viewportMode])

  const diagnostics = useMapRenderLoop({
    canvasRef,
    buildRequest: () => {
      let vp = viewport
      if (prefs.viewportMode === "fit") {
        const session = worldPeekGameSession()
        if (session) {
          vp = {
            ...viewport,
            ...mapViewportFitFromPlayableBounds(
              session.bounds,
              boxPx > 0 ? boxPx : 168
            ),
          }
        }
      }
      return {
        viewport: vp,
        player,
        cameraViewport,
        selectedMarkerId: null,
      }
    },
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
      {(showDiagnostics || prefs.showDebugOverlays) && diagnostics ? (
        <output className="text-muted-foreground pointer-events-none absolute right-1 bottom-1 text-[10px]">
          rev {diagnostics.worldRevision}
        </output>
      ) : null}
    </div>
  )
}
