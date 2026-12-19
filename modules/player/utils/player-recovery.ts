import type {
  PlayerOrientationQuaternion,
  PlayerRespawnRequest,
} from "@modules/player/player.types"
import {
  PLAYER_INITIAL_FRAME,
  type PlayerStore,
  playerAwaitSpawn,
} from "@modules/player/stores/player-store"
import { playerRecordSpawnRecoveryDiagnostic } from "@modules/player/utils/player-spawn-recovery-diagnostics"
import { playerSampleImmersion } from "@modules/player/utils/player-terrain"
import {
  VOXEL_CUBE_BODY,
  type VoxelTileCoord,
  voxelTileToWorldPosition,
} from "@modules/voxel"
import {
  type WorldGameSession,
  type WorldVoxelRollValidationContext,
  worldAcquireRollValidationContext,
  worldDeriveRestingWorldPositionForTile,
  worldPeekGameSession,
  worldPeekSessionLifecycle,
  worldQueryTileCeilingYMeters,
  worldQueryTileSupportTopYMeters,
  worldTileIsInsidePlayableBounds,
} from "@modules/world"

let pending: PlayerRespawnRequest | null = null

export function playerSessionCurrent(session: WorldGameSession): boolean {
  const lifecycle = worldPeekSessionLifecycle()
  return (
    session === worldPeekGameSession() &&
    session.getSessionGeneration() === lifecycle.sessionGeneration &&
    (lifecycle.phase === "ready" || lifecycle.phase === "initializing")
  )
}

/**
 * Queue the latest request for this generation's next eligible physics step.
 * A true result means queued, not necessarily that the pose will still be safe.
 */
export function playerRequestRespawn(
  tile?: VoxelTileCoord,
  orientation?: PlayerOrientationQuaternion,
  centerY?: number
): boolean {
  const session = worldPeekGameSession()
  if (!session || !playerSessionCurrent(session)) return false
  pending = {
    generation: session.getSessionGeneration(),
    tile: tile && { ...tile },
    orientation: orientation && { ...orientation },
    centerY,
  }
  return true
}

export function playerConsumeRespawn(session: WorldGameSession) {
  const request = pending
  pending = null
  return request?.generation === session.getSessionGeneration() ? request : null
}

// Cube symmetries have one, two or four nonzero components of equal magnitude.
// Snap serialization noise only; a partial turn is not a safe resting pose.
function restingOrientation(q: PlayerOrientationQuaternion) {
  const tolerance = 1e-6
  const values = [q.x, q.y, q.z, q.w]
  const count = values.filter((v) => Math.abs(v) > tolerance).length
  if (count === 0 || count === 3) return null
  const magnitude = count === 2 ? Math.SQRT1_2 : 1 / Math.sqrt(count)
  const snap = (v: number) =>
    Math.abs(v) <= tolerance ? 0 : Math.sign(v) * magnitude
  if (
    !values.every(
      (v) => Number.isFinite(v) && Math.abs(v - snap(v)) <= tolerance
    )
  )
    return null
  return { x: snap(q.x), y: snap(q.y), z: snap(q.z), w: snap(q.w) }
}

function spawnAt(
  world: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord | null,
  request?: PlayerRespawnRequest
): PlayerStore | null {
  if (
    !tile ||
    !Number.isInteger(tile.tileX) ||
    !Number.isInteger(tile.tileZ) ||
    !worldTileIsInsidePlayableBounds(tile)
  )
    return null
  const orientationQuaternion = request?.orientation
    ? restingOrientation(request.orientation)
    : PLAYER_INITIAL_FRAME.orientationQuaternion
  if (!orientationQuaternion) return null

  const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
  let centerY = request?.centerY
  if (centerY === undefined) {
    const rest = worldDeriveRestingWorldPositionForTile(world, tile)
    if (rest.kind !== "supported") return null
    centerY = rest.position.y
  }
  // A saved pose may be on a bridge or below it, in the same column.
  const feet = centerY - half
  if (
    !Number.isFinite(centerY) ||
    worldQueryTileSupportTopYMeters(world, tile, feet) !== feet ||
    worldQueryTileCeilingYMeters(world, tile, feet) < centerY + half
  )
    return null
  const position = { ...voxelTileToWorldPosition(tile), y: centerY }
  const pose = {
    tilePosition: tile,
    position,
    motion: { phase: "idle" } as const,
  }
  return {
    ...PLAYER_INITIAL_FRAME,
    revision: world.revision,
    ...pose,
    immersion: playerSampleImmersion(world, pose),
    orientationQuaternion,
    supportTopYMeters: feet,
  }
}

export function playerResolveRespawn(
  session: WorldGameSession,
  previous: PlayerStore,
  request: PlayerRespawnRequest | null
): PlayerStore {
  const world = worldAcquireRollValidationContext(session)
  const defaultTile = () => session.getSpawnState().resolvedTile
  const requested =
    request && spawnAt(world, request.tile ?? defaultTile(), request)
  const next = requested ?? spawnAt(world, defaultTile())
  if (!next || request || previous.collision) {
    playerRecordSpawnRecoveryDiagnostic({
      status: !next
        ? "no-valid-tile"
        : previous.collision === "void"
          ? "out-of-world"
          : "applied",
      worldRevision: world.revision,
      fromTile: previous.tilePosition,
      toTile: next?.tilePosition ?? null,
    })
  }
  return next ?? { ...playerAwaitSpawn(previous), revision: world.revision }
}
