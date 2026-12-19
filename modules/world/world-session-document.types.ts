import type { VoxelBlockId, VoxelTileCoord } from "@modules/voxel"
import type { WorldPlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"

export const WORLD_SESSION_DOCUMENT_VERSION = 1 as const

export type WorldSessionDocumentCell = {
  cellX: number
  cellY: number
  cellZ: number
  blockId: VoxelBlockId
}

export type WorldSessionDocumentLayout = {
  widthMeters: number
  depthMeters: number
  tileSizeMeters: number
  gridElevationMeters: number
  gridVisible: boolean
}

/** Versioned on-disk / clipboard world session payload (Phase 07.7). */
export type WorldSessionDocument = {
  version: typeof WORLD_SESSION_DOCUMENT_VERSION
  layout: WorldSessionDocumentLayout
  playableTileBounds: WorldPlayableTileBounds
  configuredSpawnTile: VoxelTileCoord
  occupiedCells: readonly WorldSessionDocumentCell[]
  /** Absent in legacy v1 documents where every stored chunk is active. */
  unloadedChunkKeys?: readonly string[]
}
