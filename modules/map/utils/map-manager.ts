import { MAP_CONFIGURATION_DEFAULT } from "@modules/map/map.constants"
import type {
  MapConfiguration,
  MapDiagnostics,
  MapLayerId,
  MapMarker,
  MapRenderRequest,
  MapSessionBinding,
  MapViewportState,
} from "@modules/map/map.types"
import { mapRenderToCanvas } from "@modules/map/utils/map-canvas-renderer"
import { mapEnumerateTilesInSquare } from "@modules/map/utils/map-coordinates"
import {
  type MapMarkerInput,
  type MapMarkerRegistry,
  mapCreateMarkerRegistry,
} from "@modules/map/utils/map-marker-registry"
import {
  type MapTerrainCache,
  mapCreateTerrainCache,
} from "@modules/map/utils/map-terrain-cache"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

export type MapManager = {
  getConfiguration: () => MapConfiguration
  patchConfiguration: (patch: Partial<MapConfiguration>) => void
  setLayerVisible: (layerId: MapLayerId, visible: boolean) => void
  getViewport: () => MapViewportState
  setViewport: (patch: Partial<MapViewportState>) => void
  bindSession: (session: WorldGameSession | null) => void
  getSessionBinding: () => MapSessionBinding
  registerMarker: (marker: MapMarkerInput) => MapMarker
  updateMarker: (id: string, patch: Partial<MapMarkerInput>) => MapMarker | null
  removeMarker: (id: string) => boolean
  clearMarkers: (filter?: (marker: MapMarker) => boolean) => void
  listMarkers: () => readonly MapMarker[]
  warmupVisibleRegion: (centerTile: { tileX: number; tileZ: number }) => void
  render: (request: MapRenderRequest) => MapDiagnostics
  dispose: () => void
}

const DEFAULT_VIEWPORT: MapViewportState = {
  centerTile: { tileX: 0, tileZ: 0 },
  followPlayer: true,
  coverage: 20,
  pixelsPerTile: 12,
  panOffsetTiles: { x: 0, z: 0 },
}

export function mapCreateManager(): MapManager {
  let configuration: MapConfiguration = {
    ...MAP_CONFIGURATION_DEFAULT,
    layerVisibility: { ...MAP_CONFIGURATION_DEFAULT.layerVisibility },
  }
  let viewport: MapViewportState = { ...DEFAULT_VIEWPORT }
  let session: WorldGameSession | null = null
  let sessionGeneration = 0
  let worldRevision = -1
  let volumeUnsubscribe: (() => void) | null = null
  let lastInvalidationReason: string | null = null

  const markers: MapMarkerRegistry = mapCreateMarkerRegistry()
  const terrain: MapTerrainCache = mapCreateTerrainCache()

  let lastDiagnostics: MapDiagnostics = {
    sampledCells: 0,
    visibleMarkers: 0,
    cacheHits: 0,
    cacheMisses: 0,
    renderDurationMs: 0,
    worldRevision: -1,
    sessionGeneration: 0,
    lastCacheInvalidationReason: null,
  }

  function bindVolumeListeners() {
    volumeUnsubscribe?.()
    volumeUnsubscribe = null
    if (!session) return
    volumeUnsubscribe = session.volume.subscribe((event) => {
      if (event.revision !== worldRevision) {
        worldRevision = event.revision
        terrain.clear("volume-revision")
        lastInvalidationReason = "volume-revision"
      }
    })
  }

  return {
    getConfiguration() {
      return configuration
    },
    patchConfiguration(patch) {
      configuration = {
        ...configuration,
        ...patch,
        layerVisibility: {
          ...configuration.layerVisibility,
          ...patch.layerVisibility,
        },
      }
      if (patch.coverage) {
        viewport = { ...viewport, coverage: patch.coverage }
      }
    },
    setLayerVisible(layerId, visible) {
      configuration = {
        ...configuration,
        layerVisibility: {
          ...configuration.layerVisibility,
          [layerId]: visible,
        },
      }
    },
    getViewport() {
      return viewport
    },
    setViewport(patch) {
      viewport = { ...viewport, ...patch }
    },
    bindSession(nextSession) {
      session = nextSession
      sessionGeneration = nextSession?.getSessionGeneration() ?? 0
      worldRevision = nextSession?.volume.getRevision() ?? -1
      terrain.bindVolume(nextSession?.volume ?? null, worldRevision)
      terrain.clear("session-bind")
      lastInvalidationReason = "session-bind"
      markers.clear()
      bindVolumeListeners()
    },
    getSessionBinding() {
      return {
        session,
        sessionGeneration,
        worldRevision,
      }
    },
    registerMarker(input) {
      return markers.register(input)
    },
    updateMarker(id, patch) {
      return markers.update(id, patch)
    },
    removeMarker(id) {
      return markers.remove(id)
    },
    clearMarkers(filter) {
      markers.clear(filter)
    },
    listMarkers() {
      return markers.list()
    },
    warmupVisibleRegion(centerTile) {
      const tiles = mapEnumerateTilesInSquare(
        centerTile,
        configuration.coverage
      )
      terrain.warmup(tiles)
    },
    render(request) {
      terrain.resetStats()
      const centerTile = request.viewport.followPlayer
        ? (request.player?.tile ?? request.viewport.centerTile)
        : {
            tileX:
              request.viewport.centerTile.tileX +
              request.viewport.panOffsetTiles.x,
            tileZ:
              request.viewport.centerTile.tileZ +
              request.viewport.panOffsetTiles.z,
          }

      const tiles = mapEnumerateTilesInSquare(
        centerTile,
        request.viewport.coverage
      )
      terrain.warmup(tiles)

      const canvas = request.canvas
      const dpr = window.devicePixelRatio || 1
      const displayWidth = canvas.clientWidth
      const displayHeight = canvas.clientHeight
      if (
        canvas.width !== displayWidth * dpr ||
        canvas.height !== displayHeight * dpr
      ) {
        canvas.width = displayWidth * dpr
        canvas.height = displayHeight * dpr
      }
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        return lastDiagnostics
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const pixelsPerTile = request.viewport.pixelsPerTile
      const renderMs = mapRenderToCanvas({
        ctx,
        width: displayWidth,
        height: displayHeight,
        configuration,
        coverage: request.viewport.coverage,
        centerTile,
        getCell: (tileX, tileZ) => terrain.get(tileX, tileZ),
        markers: markers.list({ visibleOnly: true }),
        player: request.player,
        cameraViewport: request.cameraViewport,
        selectedMarkerId: request.selectedMarkerId,
        pixelsPerTile,
      })

      const stats = terrain.getStats()
      lastDiagnostics = {
        sampledCells: tiles.length,
        visibleMarkers: markers.list({ visibleOnly: true }).length,
        cacheHits: stats.hits,
        cacheMisses: stats.misses,
        renderDurationMs: renderMs,
        worldRevision,
        sessionGeneration,
        lastCacheInvalidationReason: lastInvalidationReason,
      }
      return lastDiagnostics
    },
    dispose() {
      volumeUnsubscribe?.()
      volumeUnsubscribe = null
      session = null
      markers.clear()
      terrain.clear("dispose")
    },
  }
}
