import type { VoxelTileCoord } from "@modules/voxel"
import type { WorldInspectorBlockDistributionEntry } from "@modules/world/utils/world-build-inspector-block-distribution"
import { worldBuildInspectorBlockDistribution } from "@modules/world/utils/world-build-inspector-block-distribution"
import { worldDeriveBoundaryColliderCount } from "@modules/world/utils/world-derive-boundary-collider-count"
import type { WorldInspectorFloorCoverage } from "@modules/world/utils/world-derive-inspector-floor-coverage"
import { worldDeriveInspectorFloorCoverage } from "@modules/world/utils/world-derive-inspector-floor-coverage"
import {
  type WorldPlayableTileBounds,
  worldDerivePlayableTileBounds,
} from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldDeriveTileCount } from "@modules/world/utils/world-derive-tile-count"
import {
  worldPeekGameSession,
  worldPeekGameSessionAttachCount,
} from "@modules/world/utils/world-game-session"
import {
  WORLD_DEFAULT_SPAWN_TILE,
  WORLD_LAYOUT,
} from "@modules/world/world.constants"

export type WorldInspectorSessionStatus =
  "uninitialized" | "detached" | "active"

export type WorldInspectorSnapshot = {
  widthMeters: number
  depthMeters: number
  tileSizeMeters: number
  tileCount: number
  gridVisible: boolean
  sessionStatus: WorldInspectorSessionStatus
  sessionAttachCount: number
  voxelRevision: number | null
  occupiedCellCount: number | null
  blockDistribution: WorldInspectorBlockDistributionEntry[] | null
  playableTileBounds: WorldPlayableTileBounds
  floorCoverage: WorldInspectorFloorCoverage | null
  spawnTile: VoxelTileCoord
  boundaryColliderCount: number
}

type CachedVolumeMetrics = {
  revision: number
  occupiedCellCount: number
  blockDistribution: WorldInspectorBlockDistributionEntry[]
  floorCoverage: WorldInspectorFloorCoverage
}

let cachedVolumeMetrics: CachedVolumeMetrics | null = null

function worldReadCachedVolumeMetrics(): CachedVolumeMetrics | null {
  const session = worldPeekGameSession()
  if (!session) {
    cachedVolumeMetrics = null
    return null
  }

  const revision = session.getRevision()
  if (cachedVolumeMetrics?.revision === revision) {
    return cachedVolumeMetrics
  }

  const bounds = worldDerivePlayableTileBounds()
  const blockDistribution = worldBuildInspectorBlockDistribution(session.volume)
  const floorCoverage = worldDeriveInspectorFloorCoverage(
    session.volume,
    bounds
  )

  let occupiedCellCount = 0
  for (const entry of blockDistribution) {
    occupiedCellCount += entry.count
  }

  cachedVolumeMetrics = {
    revision,
    occupiedCellCount,
    blockDistribution,
    floorCoverage,
  }
  return cachedVolumeMetrics
}

function worldDeriveInspectorSessionStatus(): WorldInspectorSessionStatus {
  const attachCount = worldPeekGameSessionAttachCount()
  const session = worldPeekGameSession()

  if (!session && attachCount === 0) {
    return "uninitialized"
  }
  if (!session && attachCount > 0) {
    return "detached"
  }
  return "active"
}

let cachedInspectorSnapshot: WorldInspectorSnapshot | null = null

/** @internal Test isolation */
export function worldResetInspectorVolumeMetricsCacheForTests(): void {
  cachedVolumeMetrics = null
  worldInvalidateInspectorSnapshotCache()
}

/** Drops the memoized object returned from `worldReadInspectorSnapshot`. */
export function worldInvalidateInspectorSnapshotCache(): void {
  cachedInspectorSnapshot = null
}

function worldBuildInspectorSnapshot(): WorldInspectorSnapshot {
  const { widthMeters, depthMeters, tileSizeMeters, gridVisible } = WORLD_LAYOUT
  const volumeMetrics = worldReadCachedVolumeMetrics()
  const playableTileBounds = worldDerivePlayableTileBounds()

  return {
    widthMeters,
    depthMeters,
    tileSizeMeters,
    tileCount: worldDeriveTileCount(widthMeters, depthMeters, tileSizeMeters),
    gridVisible,
    sessionStatus: worldDeriveInspectorSessionStatus(),
    sessionAttachCount: worldPeekGameSessionAttachCount(),
    voxelRevision: volumeMetrics?.revision ?? null,
    occupiedCellCount: volumeMetrics?.occupiedCellCount ?? null,
    blockDistribution: volumeMetrics?.blockDistribution ?? null,
    playableTileBounds,
    floorCoverage: volumeMetrics?.floorCoverage ?? null,
    spawnTile: WORLD_DEFAULT_SPAWN_TILE,
    boundaryColliderCount: worldDeriveBoundaryColliderCount(),
  }
}

export function worldReadInspectorSnapshot(): WorldInspectorSnapshot {
  if (cachedInspectorSnapshot) {
    return cachedInspectorSnapshot
  }

  cachedInspectorSnapshot = worldBuildInspectorSnapshot()
  return cachedInspectorSnapshot
}
