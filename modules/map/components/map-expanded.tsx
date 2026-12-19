"use client"

import { useMapCameraViewport } from "@modules/map/hooks/map-use-camera-viewport"
import { useMapPlayerTracking } from "@modules/map/hooks/map-use-player-tracking"
import { useMapRenderLoop } from "@modules/map/hooks/map-use-render-loop"
import { MAP_LAYER_IDS } from "@modules/map/map.constants"
import type {
  MapCoverageSize,
  MapDiagnostics,
  MapLayerId,
  MapMarker,
} from "@modules/map/map.types"
import { useMapManager } from "@modules/map/stores/map-manager-context"
import { playerSetInputBlocked } from "@modules/player"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type WheelEvent,
} from "react"

type MapExpandedProps = Readonly<{
  coverage?: MapCoverageSize
  className?: string
}>

export function MapExpanded({
  coverage: initialCoverage = 40,
  className,
}: MapExpandedProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const manager = useMapManager()
  const player = useMapPlayerTracking()
  const cameraViewport = useMapCameraViewport()
  const [coverage, setCoverage] = useState<MapCoverageSize>(initialCoverage)
  const [selectedMarkerId] = useState<string | null>(null)
  const [followPlayer, setFollowPlayer] = useState(true)
  const [pixelsPerTile, setPixelsPerTile] = useState(14)
  const [pan, setPan] = useState({ x: 0, z: 0 })
  const [layerVisibility, setLayerVisibility] = useState(
    () => manager.getConfiguration().layerVisibility
  )

  useEffect(() => {
    setCoverage(initialCoverage)
  }, [initialCoverage])

  useEffect(() => {
    manager.patchConfiguration({ coverage })
  }, [coverage, manager])

  const viewport = useMemo(
    () => ({
      ...manager.getViewport(),
      coverage,
      followPlayer,
      pixelsPerTile,
      panOffsetTiles: pan,
    }),
    [coverage, followPlayer, manager, pan, pixelsPerTile]
  )

  const diagnostics = useMapRenderLoop({
    canvasRef,
    buildRequest: () => ({
      viewport,
      player,
      cameraViewport,
      selectedMarkerId,
    }),
  })

  const selectedMarker = useMemo((): MapMarker | null => {
    if (!selectedMarkerId) return null
    return (
      manager.listMarkers().find((marker) => marker.id === selectedMarkerId) ??
      null
    )
  }, [manager, selectedMarkerId])

  const blockGameplay = useCallback((blocked: boolean) => {
    playerSetInputBlocked(blocked)
  }, [])

  const onWheel = useCallback(
    (event: WheelEvent<HTMLCanvasElement>) => {
      event.preventDefault()
      event.stopPropagation()
      const delta = event.deltaY > 0 ? -1 : 1
      setPixelsPerTile((current) => {
        const config = manager.getConfiguration()
        return Math.max(
          config.minPixelsPerTile,
          Math.min(config.maxPixelsPerTile, current + delta)
        )
      })
    },
    [manager]
  )

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLCanvasElement>) => {
      event.stopPropagation()
      blockGameplay(true)
      const originX = event.clientX
      const originY = event.clientY
      const startPan = { ...pan }

      function onMove(moveEvent: PointerEvent) {
        const dx = Math.round((moveEvent.clientX - originX) / pixelsPerTile)
        const dz = Math.round((moveEvent.clientY - originY) / pixelsPerTile)
        setFollowPlayer(false)
        setPan({ x: startPan.x - dx, z: startPan.z + dz })
      }

      function onUp() {
        blockGameplay(false)
        window.removeEventListener("pointermove", onMove)
        window.removeEventListener("pointerup", onUp)
      }

      window.addEventListener("pointermove", onMove)
      window.addEventListener("pointerup", onUp)
    },
    [blockGameplay, pan, pixelsPerTile]
  )

  const recenter = useCallback(() => {
    setFollowPlayer(true)
    setPan({ x: 0, z: 0 })
  }, [])

  const toggleLayer = useCallback(
    (layerId: MapLayerId) => {
      const visible = manager.getConfiguration().layerVisibility[layerId]
      manager.setLayerVisible(layerId, !visible)
      setLayerVisibility({ ...manager.getConfiguration().layerVisibility })
    },
    [manager]
  )

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant="secondary" onClick={recenter}>
          Recenter on player
        </Button>
        <label className="text-muted-foreground flex items-center gap-2 text-sm">
          Coverage
          <select
            className="bg-background border-input rounded-md border px-2 py-1 text-sm"
            value={coverage}
            onChange={(event) => {
              setCoverage(Number(event.target.value) as MapCoverageSize)
            }}
          >
            <option value={20}>20×20</option>
            <option value={40}>40×40</option>
          </select>
        </label>
        {MAP_LAYER_IDS.map((layerId) => (
          <Button
            key={layerId}
            type="button"
            size="sm"
            variant={layerVisibility[layerId] ? "default" : "outline"}
            onClick={() => toggleLayer(layerId)}
          >
            {layerId}
          </Button>
        ))}
      </div>
      <div className="border-border relative min-h-[320px] flex-1 overflow-hidden rounded-md border">
        <canvas
          ref={canvasRef}
          className="bg-card h-full min-h-[320px] w-full touch-none"
          aria-label="Expanded world map"
          onWheel={onWheel}
          onPointerDown={onPointerDown}
          onPointerEnter={() => blockGameplay(true)}
          onPointerLeave={() => blockGameplay(false)}
        />
      </div>
      <MapExpandedFooter
        diagnostics={diagnostics}
        marker={selectedMarker}
        player={player}
      />
    </div>
  )
}

type MapExpandedFooterProps = Readonly<{
  diagnostics: MapDiagnostics | null
  marker: MapMarker | null
  player: ReturnType<typeof useMapPlayerTracking>
}>

function MapExpandedFooter({
  diagnostics,
  marker,
  player,
}: MapExpandedFooterProps) {
  return (
    <div className="text-muted-foreground grid gap-1 text-xs md:grid-cols-2">
      <p>
        Player tile ({player?.tile.tileX ?? "—"}, {player?.tile.tileZ ?? "—"})
        elev {player?.worldPosition.y.toFixed(2) ?? "—"} m
      </p>
      {marker ? (
        <p>
          Marker {marker.label} ({marker.type}) @ ({marker.tile.tileX},{" "}
          {marker.tile.tileZ})
        </p>
      ) : (
        <p>No marker selected — pan with drag, zoom with wheel.</p>
      )}
      {diagnostics ? (
        <p className="md:col-span-2">
          cells {diagnostics.sampledCells} · markers{" "}
          {diagnostics.visibleMarkers} · cache {diagnostics.cacheHits}/
          {diagnostics.cacheMisses} · render{" "}
          {diagnostics.renderDurationMs.toFixed(2)} ms · session gen{" "}
          {diagnostics.sessionGeneration} · world rev{" "}
          {diagnostics.worldRevision}
        </p>
      ) : null}
    </div>
  )
}
