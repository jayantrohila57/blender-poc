import { PLAYER_ICE_COAST_TILES } from "@modules/player/player.constants"
import type {
  PlayerFrame,
  PlayerRoll,
  PlayerTilePosition,
} from "@modules/player/player.types"
import {
  PLAYER_PHYSICS,
  type PlayerTuning,
} from "@modules/player/player-physics.constants"
import { playerComputeCubeRollTransform } from "@modules/player/utils/player-compute-cube-roll-transform"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import { playerIsometricCardinalToTileDelta } from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"
import { playerLevelMovementAllowed } from "@modules/player/utils/player-level-policy"
import { playerBeginFall } from "@modules/player/utils/player-physics-vertical-step"
import { playerRecordRollValidationDiagnostic } from "@modules/player/utils/player-roll-validation-diagnostics"
import type { PlayerRollValidationRejectReason } from "@modules/player/utils/player-roll-validation-diagnostics.types"
import {
  playerCoast,
  playerSurface,
} from "@modules/player/utils/player-terrain"
import {
  VOXEL_CUBE_BODY,
  VOXEL_UNIT,
  voxelAddTileDelta,
  voxelTileToWorldPosition,
} from "@modules/voxel"
import {
  type WorldVoxelRollValidationContext,
  worldQueryTileCeilingYMeters,
  worldQueryTileSupportTopYMeters,
  worldTileIsInsidePlayableBounds,
} from "@modules/world"

const size = VOXEL_UNIT.cubeFootprintMeters
const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
const { dt } = PLAYER_PHYSICS

// A quarter turn reaches exactly sqrt(2) cell heights, and stays within
// the two adjacent columns. This swept envelope is exact for unit voxels.
function rollClearance(
  world: WorldVoxelRollValidationContext,
  start: PlayerTilePosition,
  target: PlayerTilePosition,
  base: number,
  rise: number
): PlayerRollValidationRejectReason | null {
  const top = base + rise + Math.SQRT2 * size
  if (worldQueryTileCeilingYMeters(world, start, base) < top) return "ceiling"
  const ceiling = worldQueryTileCeilingYMeters(world, target, base + rise)
  if (ceiling < base + rise + size) return "wall"
  if (ceiling < top) return "ceiling"
  return null
}

function stepRise(
  world: WorldVoxelRollValidationContext,
  target: PlayerTilePosition,
  base: number,
  tuning: PlayerTuning
) {
  let rise = 0
  while (
    rise < tuning.stepTiles * size &&
    worldQueryTileCeilingYMeters(world, target, base + rise) === base + rise
  ) {
    rise += size
  }
  return rise
}

export function playerStartRoll(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  direction: PlayerInputDirection,
  tuning: PlayerTuning,
  coastTiles?: number
): PlayerFrame {
  if (!playerLevelMovementAllowed("rolling")) return frame
  const startedAt = performance.now()
  const startTile = frame.tilePosition
  const target = voxelAddTileDelta(
    startTile,
    playerIsometricCardinalToTileDelta(direction)
  )
  const base = frame.position.y - half
  const rise =
    coastTiles === undefined && playerLevelMovementAllowed("climbing")
      ? stepRise(world, target, base, tuning)
      : 0
  let reason = worldTileIsInsidePlayableBounds(target)
    ? rollClearance(world, startTile, target, base, rise)
    : ("boundary" as const)
  if (
    !reason &&
    !tuning.allowDrops &&
    worldQueryTileSupportTopYMeters(world, target, base + rise) !== base + rise
  )
    reason = "ledge"
  playerRecordRollValidationDiagnostic({
    startTile,
    targetTile: target,
    accepted: reason === null,
    reason,
    riseMeters: rise,
    worldRevision: world.revision,
    durationMs: performance.now() - startedAt,
  })
  if (reason)
    return {
      ...frame,
      collision: reason,
      motion: { phase: "blocked", direction, tuning },
    }
  const speedFactor = playerSurface(world, startTile, base).speedFactor
  const rollTicks = Math.ceil(
    VOXEL_CUBE_BODY.rollDistanceMeters / (tuning.rollSpeed * speedFactor * dt)
  )
  const roll: PlayerRoll = {
    phase: rise ? "climbing" : "rolling",
    origin: frame.position,
    orientation: frame.orientationQuaternion,
    target,
    direction,
    rise,
    tick: 0,
    ticks: rise
      ? Math.ceil(rise / (tuning.climbSpeed * speedFactor * dt))
      : rollTicks,
    rollTicks,
    coastTiles: coastTiles ?? PLAYER_ICE_COAST_TILES,
  }
  return playerAdvanceRoll(world, { ...frame, collision: null }, roll, tuning)
}

function finishRoll(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  roll: PlayerRoll,
  tuning: PlayerTuning
): PlayerFrame {
  const position = voxelTileToWorldPosition(roll.target)
  position.y = roll.origin.y + roll.rise
  const support = worldQueryTileSupportTopYMeters(
    world,
    roll.target,
    position.y - half
  )
  const landed: PlayerFrame = {
    ...frame,
    position,
    tilePosition: roll.target,
    supportTopYMeters: support,
    motion: { phase: "idle" },
  }
  if (support !== position.y - half) return playerBeginFall(landed, tuning)
  const next = roll.coastTiles - 1
  const coast =
    playerLevelMovementAllowed("sliding") &&
    playerCoast(world, roll.target, support, roll.direction, next)
  return coast
    ? {
        ...landed,
        motion: {
          phase: "sliding",
          direction: roll.direction,
          remaining: next,
        },
      }
    : landed
}

export function playerAdvanceRoll(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  roll: PlayerRoll,
  tuning: PlayerTuning
): PlayerFrame {
  const base = roll.origin.y - half
  if (
    world.revision !== frame.revision &&
    rollClearance(world, frame.tilePosition, roll.target, base, roll.rise)
  ) {
    // The edit invalidated this arc, not necessarily the direction (a new
    // step may be climbable). Let held input plan afresh from the anchor.
    const anchor: PlayerFrame = {
      ...frame,
      position: roll.origin,
      orientationQuaternion: roll.orientation,
      motion: { phase: "idle" },
      collision: "world edit",
    }
    return anchor.supportTopYMeters === base
      ? anchor
      : playerBeginFall(anchor, tuning)
  }
  const tick = Math.min(roll.tick + 1, roll.ticks)
  const progress = tick / roll.ticks
  if (roll.phase === "climbing") {
    const lift = progress * progress * (3 - 2 * progress)
    return {
      ...frame,
      position: { ...roll.origin, y: roll.origin.y + roll.rise * lift },
      motion:
        tick === roll.ticks
          ? { ...roll, phase: "rolling", tick: 0, ticks: roll.rollTicks }
          : { ...roll, tick },
    }
  }
  const pose = playerComputeCubeRollTransform(
    { ...roll.origin, y: roll.origin.y + roll.rise },
    roll.orientation,
    playerIsometricCardinalToTileDelta(roll.direction),
    progress
  )
  if (tick === roll.ticks)
    return finishRoll(world, { ...frame, ...pose }, roll, tuning)
  return { ...frame, ...pose, motion: { ...roll, tick } }
}
