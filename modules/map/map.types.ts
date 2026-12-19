import type { VoxelTileCoord, VoxelWorldPosition } from "@modules/voxel"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

/** Tile span along one edge (odd); presets 20 and 40 for player-centered modes. */
export type MapCoverageSize = number

export type MapTerrainKind =
  | "solid"
  | "water"
  | "void"
  | "unloaded"
  | "path"
  | "gap"
  | "hazard"
  | "checkpoint"
  | "collectible"

export type MapCellSample = Readonly<{
  tileX: number
  tileZ: number
  kind: MapTerrainKind
  elevationYMeters: number | null
  topBlockId: string | null
  surfaceColor: string | null
  chunkLoaded: boolean
}>

export type MapMarkerType =
  | "player"
  | "spawn"
  | "destination"
  | "checkpoint"
  | "collectible"
  | "interactive"
  | "creature"
  | "hazard"
  | "waypoint"

export type MapMarker = Readonly<{
  id: string
  type: MapMarkerType
  worldPosition: VoxelWorldPosition
  tile: VoxelTileCoord
  icon: string
  color: string
  label: string
  visible: boolean
  priority: number
  layerId: string
  metadata: Readonly<Record<string, string | number | boolean>> | null
}>

export type MapLayerId =
  "terrain" | "grid" | "markers" | "player" | "camera" | "labels"

export type MapLayerVisibility = Readonly<Record<MapLayerId, boolean>>

export type MapPlayerTracking = Readonly<{
  tile: VoxelTileCoord
  worldPosition: VoxelWorldPosition
  yawRadians: number
}>

export type MapCameraViewportHint = Readonly<{
  centerWorld: VoxelWorldPosition
  halfWidthMeters: number
  halfDepthMeters: number
  aspect: number
  viewZoom: number
}> | null

export type MapViewportState = Readonly<{
  /** Tile at map centre when not locked to player. */
  centerTile: VoxelTileCoord
  followPlayer: boolean
  coverage: MapCoverageSize
  /** Expanded map: pixels per tile (minimap forces fit). */
  pixelsPerTile: number
  panOffsetTiles: Readonly<{ x: number; z: number }>
}>

export type MapConfiguration = Readonly<{
  coverage: MapCoverageSize
  gridOpacity: number
  terrainEdgeOpacity: number
  elevationShadeStrength: number
  voidColor: string
  unloadedColor: string
  waterTint: string
  hazardTint: string
  gapTint: string
  markerBaseRadiusPx: number
  minPixelsPerTile: number
  maxPixelsPerTile: number
  updateIntervalMs: number
  showCardinals: boolean
  layerVisibility: MapLayerVisibility
}>

export type MapDiagnostics = Readonly<{
  sampledCells: number
  visibleMarkers: number
  cacheHits: number
  cacheMisses: number
  renderDurationMs: number
  worldRevision: number
  sessionGeneration: number
  lastCacheInvalidationReason: string | null
}>

export type MapSessionBinding = Readonly<{
  session: WorldGameSession | null
  sessionGeneration: number
  worldRevision: number
}>

export type MapRenderRequest = Readonly<{
  canvas: HTMLCanvasElement
  viewport: MapViewportState
  player: MapPlayerTracking | null
  cameraViewport: MapCameraViewportHint
  selectedMarkerId: string | null
}>
