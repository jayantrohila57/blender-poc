import type { VoxelTileCoord } from "@modules/voxel"
import type { WorldPlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"

export type WorldSpawnRejectReason =
  | "outside-playable-bounds"
  | "missing-support"
  | "uneven-resting-height"
  | "body-blocked"
  | "headroom-blocked"

export type WorldSpawnTileValidation = {
  valid: boolean
  reasons: readonly WorldSpawnRejectReason[]
}

export type WorldSessionSpawnState = {
  configuredTile: VoxelTileCoord
  resolvedTile: VoxelTileCoord | null
  usedFallback: boolean
  validation: WorldSpawnTileValidation
  playableTileBounds: WorldPlayableTileBounds
}

export type PlayerSpawnRecoveryStatus =
  | "none"
  | "applied"
  | "no-valid-tile"
  | "skipped-active-roll"
  | "deferred-fall"
  | "out-of-world"
