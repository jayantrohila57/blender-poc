import type {
  PlayerFrame,
  PlayerImmersion,
  PlayerSwim,
} from "@modules/player/player.types"
import {
  PLAYER_PHYSICS,
  PLAYER_SWIM_ENTER_FRACTION,
  type PlayerTuning,
} from "@modules/player/player-physics.constants"
import { playerAwaitSpawn } from "@modules/player/stores/player-store"
import type { PlayerMotionInput } from "@modules/player/utils/player-directional-input"
import { playerIsometricCardinalToTileDelta } from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"
import { playerBeginFall } from "@modules/player/utils/player-physics-vertical-step"
import { playerTryCommitResourceAction } from "@modules/player/utils/player-resource-action-bridge"
import {
  VOXEL_CUBE_BODY,
  VOXEL_UNIT,
  voxelAddTileDelta,
  voxelLerpWorldBetweenTiles,
  voxelWorldToTilePosition,
} from "@modules/voxel"
import {
  type WorldVoxelRollValidationContext,
  worldQueryTileCeilingYMeters,
  worldQueryTileSupportTopYMeters,
  worldTileIsInsidePlayableBounds,
} from "@modules/world"

const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
const size = VOXEL_UNIT.cubeFootprintMeters
const { dt } = PLAYER_PHYSICS

export function playerShouldSwim(immersion: PlayerImmersion) {
  return immersion.fraction >= PLAYER_SWIM_ENTER_FRACTION
}

export function playerBeginSwim(
  frame: PlayerFrame,
  tuning: PlayerTuning,
  vy = 0
): PlayerFrame {
  return {
    ...frame,
    collision: null,
    motion: {
      phase: "swimming",
      tuning,
      vy,
      upstrokeAuthorized: false,
      direction: null,
      segment: null,
    },
  }
}

function swimSpeed(tuning: PlayerTuning, immersion: PlayerImmersion) {
  return tuning.swimSpeed * immersion.speedFactor
}

function verticalAccel(
  tuning: PlayerTuning,
  immersion: PlayerImmersion,
  vy: number,
  rising: boolean
) {
  const lift = tuning.buoyancy * immersion.buoyancy * tuning.gravity
  let accel = tuning.gravity - lift
  if (rising) accel = Math.min(accel, -tuning.swimUpSpeed / dt)
  return accel - tuning.waterDrag * vy
}

function clampVertical(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  swim: PlayerSwim,
  immersion: PlayerImmersion,
  rising: boolean
): PlayerFrame {
  const { position, tilePosition } = frame
  const feet = position.y - half
  let vy = swim.vy + verticalAccel(swim.tuning, immersion, swim.vy, rising) * dt
  let y = position.y + vy * dt
  const ceiling = worldQueryTileCeilingYMeters(world, tilePosition, feet) - half
  if (y > ceiling) {
    y = ceiling
    vy = Math.min(vy, 0)
  }
  const surface = immersion.surfaceY
  if (surface !== null && y + half > surface && vy > 0) {
    y = surface - half
    vy = 0
  }
  return {
    ...frame,
    position: { ...position, y },
    motion: { ...swim, vy },
  }
}

function advanceSwimEdge(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  swim: PlayerSwim,
  immersion: PlayerImmersion,
  rising: boolean
) {
  const segment = swim.segment
  if (!segment) return frame
  const tick = Math.min(segment.tick + 1, segment.ticks)
  const position = voxelLerpWorldBetweenTiles(
    frame.tilePosition,
    segment.target,
    tick / segment.ticks
  )
  position.y = frame.position.y
  const stepped = clampVertical(
    world,
    { ...frame, position },
    swim,
    immersion,
    rising
  )
  const tilePosition =
    tick === segment.ticks ? segment.target : frame.tilePosition
  const motion = stepped.motion as PlayerSwim
  return {
    ...stepped,
    tilePosition,
    motion: {
      ...motion,
      segment: tick === segment.ticks ? null : { ...segment, tick },
    },
  }
}

function planSwimEdge(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  swim: PlayerSwim,
  immersion: PlayerImmersion,
  direction: NonNullable<PlayerSwim["direction"]>
) {
  const target = voxelAddTileDelta(
    frame.tilePosition,
    playerIsometricCardinalToTileDelta(direction)
  )
  if (!worldTileIsInsidePlayableBounds(target))
    return { ...frame, collision: "boundary" as const }
  const feet = frame.position.y - half
  if (
    worldQueryTileCeilingYMeters(world, target, feet) <
    frame.position.y + half
  )
    return frame
  const speed = swimSpeed(swim.tuning, immersion)
  const ticks = Math.max(1, Math.ceil(size / (speed * dt)))
  return {
    ...frame,
    collision: null,
    motion: {
      ...swim,
      direction,
      segment: { target, tick: 0, ticks },
    },
  }
}

function applyCurrent(
  frame: PlayerFrame,
  tuning: PlayerTuning,
  immersion: PlayerImmersion
) {
  const { currentX, currentZ } = immersion
  if (currentX === 0 && currentZ === 0) return frame
  const magnitude = Math.hypot(currentX, currentZ)
  if (magnitude === 0) return frame
  const scale = (tuning.swimSpeed / magnitude) * dt
  const position = {
    x: frame.position.x + currentX * scale,
    y: frame.position.y,
    z: frame.position.z + currentZ * scale,
  }
  return {
    ...frame,
    position,
    tilePosition: voxelWorldToTilePosition(position),
  }
}

function exitSwim(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  tuning: PlayerTuning
): PlayerFrame {
  const feet = frame.position.y - half
  const support = worldQueryTileSupportTopYMeters(
    world,
    frame.tilePosition,
    feet
  )
  if (support === feet)
    return { ...frame, supportTopYMeters: support, motion: { phase: "idle" } }
  return playerBeginFall({ ...frame, supportTopYMeters: support }, tuning)
}

export function playerAdvanceSwim(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  swim: PlayerSwim,
  input: PlayerMotionInput,
  immersion: PlayerImmersion
): PlayerFrame {
  if (!playerShouldSwim(immersion)) return exitSwim(world, frame, swim.tuning)

  let swimState = swim
  if (!input.jump && swim.upstrokeAuthorized) {
    swimState = { ...swim, upstrokeAuthorized: false }
  }
  if (input.jump && swim.vy <= 0) {
    if (playerTryCommitResourceAction("swimBurst")) {
      swimState = {
        ...swimState,
        vy: swim.tuning.swimUpSpeed,
        upstrokeAuthorized: true,
      }
    }
  }
  let next: PlayerFrame = { ...frame, motion: swimState }

  const steer = input.direction ?? swimState.direction
  if (steer && !swimState.segment)
    next = planSwimEdge(world, next, swimState, immersion, steer)

  swimState = next.motion as PlayerSwim
  const rising = Boolean(input.jump && swimState.upstrokeAuthorized)
  next = swimState.segment
    ? advanceSwimEdge(world, next, swimState, immersion, rising)
    : clampVertical(world, next, swimState, immersion, rising)
  next = applyCurrent(next, swim.tuning, immersion)

  const feet = next.position.y - half
  const support = worldQueryTileSupportTopYMeters(
    world,
    next.tilePosition,
    feet
  )
  if (next.position.y < swim.tuning.recoveryY && support === null)
    return playerAwaitSpawn({ ...next, collision: "void" })
  return { ...next, supportTopYMeters: support }
}
