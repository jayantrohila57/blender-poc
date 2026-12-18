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
import { WORLD_LAYOUT } from "@modules/world/world.constants"
import type {
  WorldSessionSpawnState,
  WorldSpawnRejectReason,
} from "@modules/world/world-spawn.types"

export type WorldInspectorSessionStatus =
  | "uninitialized"
  | "detached"
  | "active"

export type WorldInspectorSnapshot = {
  widthMeters: number
  depthMeters: number
  tileSizeMeters: number
  tileCount: number
  gridVisible: boolean
  sessionStatus: WorldInspectorSessionStatus
  sessionAttachCount: number
  sessionGeneration: number | null
  voxelRevision: number | null
  occupiedCellCount: number | null
  blockDistribution: WorldInspectorBlockDistributionEntry[] | null
  playableTileBounds: WorldPlayableTileBounds
  floorCoverage: WorldInspectorFloorCoverage | null
  configuredSpawnTile: VoxelTileCoord
  resolvedSpawnTile: VoxelTileCoord | null
  spawnUsedFallback: boolean
  spawnRejectReasons: readonly WorldSpawnRejectReason[]
  boundaryColliderCount: number
}

type CachedVolumeMetrics = {
  sessionGeneration: number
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
  const sessionGeneration = session.getSessionGeneration()
  if (
    cachedVolumeMetrics?.revision === revision &&
    cachedVolumeMetrics.sessionGeneration === sessionGeneration
  ) {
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
    sessionGeneration,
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

function worldPeekSpawnStateForInspector(): WorldSessionSpawnState | null {
  return worldPeekGameSession()?.getSpawnState() ?? null
}

function worldInspectorSnapshotCacheKey(): string {
  const attachCount = worldPeekGameSessionAttachCount()
  const session = worldPeekGameSession()
  const spawn = worldPeekSpawnStateForInspector()
  const volumeMetrics = worldReadCachedVolumeMetrics()

  return [
    worldDeriveInspectorSessionStatus(),
    attachCount,
    session?.getSessionGeneration() ?? "none",
    volumeMetrics?.revision ?? "none",
    spawn?.configuredTile.tileX ?? "x",
    spawn?.configuredTile.tileZ ?? "z",
    spawn?.resolvedTile?.tileX ?? "rx",
    spawn?.resolvedTile?.tileZ ?? "rz",
    spawn?.usedFallback ?? false,
    spawn?.validation.reasons.join(",") ?? "",
  ].join("|")
}

let cachedInspectorSnapshot: WorldInspectorSnapshot | null = null
let cachedInspectorSnapshotKey: string | null = null

/** @internal Test isolation */
export function worldResetInspectorVolumeMetricsCacheForTests(): void {
  cachedVolumeMetrics = null
  worldInvalidateInspectorSnapshotCache()
}

/** Drops the memoized object returned from `worldReadInspectorSnapshot`. */
export function worldInvalidateInspectorSnapshotCache(): void {
  cachedInspectorSnapshot = null
  cachedInspectorSnapshotKey = null
}

function worldBuildInspectorSnapshot(): WorldInspectorSnapshot {
  const { widthMeters, depthMeters, tileSizeMeters, gridVisible } = WORLD_LAYOUT
  const volumeMetrics = worldReadCachedVolumeMetrics()
  const playableTileBounds = worldDerivePlayableTileBounds()
  const spawnState = worldPeekSpawnStateForInspector()
  const session = worldPeekGameSession()

  return {
    widthMeters,
    depthMeters,
    tileSizeMeters,
    tileCount: worldDeriveTileCount(widthMeters, depthMeters, tileSizeMeters),
    gridVisible,
    sessionStatus: worldDeriveInspectorSessionStatus(),
    sessionAttachCount: worldPeekGameSessionAttachCount(),
    sessionGeneration: session?.getSessionGeneration() ?? null,
    voxelRevision: volumeMetrics?.revision ?? null,
    occupiedCellCount: volumeMetrics?.occupiedCellCount ?? null,
    blockDistribution: volumeMetrics?.blockDistribution ?? null,
    playableTileBounds,
    floorCoverage: volumeMetrics?.floorCoverage ?? null,
    configuredSpawnTile: spawnState?.configuredTile ?? { tileX: 0, tileZ: 0 },
    resolvedSpawnTile: spawnState?.resolvedTile ?? null,
    spawnUsedFallback: spawnState?.usedFallback ?? false,
    spawnRejectReasons: spawnState?.validation.reasons ?? [],
    boundaryColliderCount: worldDeriveBoundaryColliderCount(),
  }
}

export function worldReadInspectorSnapshot(): WorldInspectorSnapshot {
  const cacheKey = worldInspectorSnapshotCacheKey()
  if (cachedInspectorSnapshot && cachedInspectorSnapshotKey === cacheKey) {
    return cachedInspectorSnapshot
  }

  cachedInspectorSnapshotKey = cacheKey
  cachedInspectorSnapshot = worldBuildInspectorSnapshot()
  return cachedInspectorSnapshot
}