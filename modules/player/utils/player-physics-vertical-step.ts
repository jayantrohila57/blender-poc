import type { PlayerAir, PlayerFrame } from "@modules/player/player.types"
import {
  PLAYER_AIR_QUARTER_TURNS_PER_TILE,
  PLAYER_PHYSICS,
  type PlayerTuning,
} from "@modules/player/player-physics.constants"
import { playerAwaitSpawn } from "@modules/player/stores/player-store"
import { playerComputeCubeTurnOrientation } from "@modules/player/utils/player-compute-cube-roll-transform"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import { playerIsometricCardinalToTileDelta } from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"
import { playerRecordLandingDiagnostic } from "@modules/player/utils/player-landing-diagnostics"
import {
  VOXEL_CUBE_BODY,
  VOXEL_UNIT,
  voxelAddTileDelta,
  voxelLerpWorldBetweenTiles,
  voxelTileToWorldPosition,
} from "@modules/voxel"
import {
  type WorldVoxelRollValidationContext,
  worldQueryTileCeilingYMeters,
  worldQueryTileSupportTopYMeters,
  worldTileIsInsidePlayableBounds,
} from "@modules/world"

const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
const { dt } = PLAYER_PHYSICS

export function playerBeginFall(
  frame: PlayerFrame,
  tuning: PlayerTuning
): PlayerFrame {
  return {
    ...frame,
    motion: {
      phase: "falling",
      tuning,
      peak: frame.position.y,
      vy: 0,
      coyote: tuning.coyoteMs / 1000,
      direction: null,
      remaining: 0,
      segment: null,
    },
  }
}

function launchSpeed(tuning: PlayerTuning) {
  return (
    tuning.jumpVelocity || Math.sqrt(2 * tuning.gravity * tuning.jumpHeight)
  )
}

export function playerBeginJump(
  frame: PlayerFrame,
  tuning: PlayerTuning,
  direction: PlayerInputDirection | null
): PlayerFrame {
  return {
    ...frame,
    collision: null,
    motion: {
      phase: "jumping",
      tuning,
      peak: frame.position.y,
      vy: launchSpeed(tuning),
      coyote: 0,
      direction,
      remaining: tuning.jumpTiles,
      segment: null,
    },
  }
}

function height(y: number, vy: number, g: number, t: number) {
  return y + t * (vy - (g * t) / 2)
}

/** Start and finish gently, while maintaining the same angular speed at
 * successive tile boundaries. Every committed tile still ends on a cube symmetry. */
function airTurnQuarterTurns(air: PlayerAir, progress: number): number {
  const first = air.remaining === air.tuning.jumpTiles
  const last = air.remaining === 1
  const easeIn = (t: number) => t * t * (2 - t)
  const eased =
    first && last
      ? progress * progress * (3 - 2 * progress)
      : first
        ? easeIn(progress)
        : last
          ? 1 - easeIn(1 - progress)
          : progress
  return eased * PLAYER_AIR_QUARTER_TURNS_PER_TILE
}

// Rotating in the air expands the bounding box. Test every overlapped
// column at physics ticks and half ticks, rather than assuming axis-aligned clearance.
function edgeCollision(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  air: PlayerAir,
  segment: NonNullable<PlayerAir["segment"]>
): "wall" | "ceiling" | null {
  const { gravity } = air.tuning
  const size = VOXEL_UNIT.cubeFootprintMeters
  const dx = segment.target.tileX - frame.tilePosition.tileX
  const dz = segment.target.tileZ - frame.tilePosition.tileZ
  for (let tick = segment.tick; tick <= segment.ticks; tick += 0.5) {
    const time = (tick - segment.tick) * dt
    const progress = tick / segment.ticks
    const angle = (airTurnQuarterTurns(air, progress) * Math.PI) / 2
    const extent =
      half * (Math.abs(Math.cos(angle)) + Math.abs(Math.sin(angle)))
    const centerY = height(frame.position.y, air.vy, gravity, time)
    const center = progress * size
    const first = Math.floor((center - extent + half + 1e-8) / size)
    const last = Math.floor((center + extent + half - 1e-8) / size)
    for (let offset = first; offset <= last; offset++) {
      const tile = {
        tileX: frame.tilePosition.tileX + dx * offset,
        tileZ: frame.tilePosition.tileZ + dz * offset,
      }
      if (!worldTileIsInsidePlayableBounds(tile)) return "wall"
      const ceiling = worldQueryTileCeilingYMeters(
        world,
        tile,
        centerY - extent + 1e-8
      )
      if (ceiling < centerY + extent - 1e-8)
        return ceiling < frame.position.y + half ? "wall" : "ceiling"
    }
  }
  return null
}

function planEdge(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame & { motion: PlayerAir }
): PlayerFrame & { motion: PlayerAir } {
  const air = frame.motion
  if (!air.direction) return frame
  const target = voxelAddTileDelta(
    frame.tilePosition,
    playerIsometricCardinalToTileDelta(air.direction)
  )
  if (!worldTileIsInsidePlayableBounds(target)) {
    return {
      ...frame,
      collision: "boundary",
      motion: { ...air, direction: null },
    }
  }
  const { tuning } = air
  const ticks = Math.max(
    1,
    Math.floor(
      (2 * launchSpeed(tuning)) / (tuning.gravity * tuning.jumpTiles * dt)
    )
  )
  const segment = {
    target,
    tick: 0,
    ticks,
    orientation: frame.orientationQuaternion,
  }
  const collision = edgeCollision(world, frame, air, segment)
  if (collision) return { ...frame, collision }
  return { ...frame, collision: null, motion: { ...air, segment } }
}

function advanceEdge(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  air: PlayerAir,
  segment: NonNullable<PlayerAir["segment"]>
): PlayerFrame {
  const tick = Math.min(segment.tick + 1, segment.ticks)
  const done = tick === segment.ticks
  const position = voxelLerpWorldBetweenTiles(
    frame.tilePosition,
    segment.target,
    tick / segment.ticks
  )
  position.y = height(frame.position.y, air.vy, air.tuning.gravity, dt)
  const vy = air.vy - air.tuning.gravity * dt
  const tilePosition = done ? segment.target : frame.tilePosition
  const orientationQuaternion = playerComputeCubeTurnOrientation(
    segment.orientation,
    {
      tileX: segment.target.tileX - frame.tilePosition.tileX,
      tileZ: segment.target.tileZ - frame.tilePosition.tileZ,
    },
    airTurnQuarterTurns(air, tick / segment.ticks)
  )
  return {
    ...frame,
    position,
    tilePosition,
    orientationQuaternion,
    supportTopYMeters: worldQueryTileSupportTopYMeters(
      world,
      tilePosition,
      position.y - half
    ),
    motion: {
      ...air,
      phase: vy > 0 ? "jumping" : "falling",
      vy,
      peak: Math.max(air.peak, position.y),
      remaining: air.remaining - Number(done),
      segment: done ? null : { ...segment, tick },
    },
  }
}

function verticalStep(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  air: PlayerAir
): PlayerFrame {
  const { position, tilePosition } = frame
  const feet = position.y - half
  const floor = worldQueryTileSupportTopYMeters(world, tilePosition, feet)
  const limit = worldQueryTileCeilingYMeters(world, tilePosition, feet) - half
  const g = air.tuning.gravity
  const apex = height(
    position.y,
    air.vy,
    g,
    Math.max(0, Math.min(dt, air.vy / g))
  )
  const hit = apex >= limit && air.vy > 0
  const y = hit ? limit : height(position.y, air.vy, g, dt)
  const vy = hit ? 0 : air.vy - g * dt
  const peak = Math.max(air.peak, Math.min(apex, limit))
  if (floor !== null && y <= floor + half && vy <= 0) {
    playerRecordLandingDiagnostic({
      supportTopYMeters: floor,
      verticalSpeedMetersPerSecond: vy,
      fallDistanceMeters: peak - floor - half,
      worldRevision: world.revision,
      recordedAtMs: performance.now(),
    })
    return {
      ...frame,
      position: { ...position, y: floor + half },
      supportTopYMeters: floor,
      motion: { phase: "landing" },
      collision: "ground",
    }
  }
  if (y < air.tuning.recoveryY && floor === null) {
    return playerAwaitSpawn({ ...frame, collision: "void" })
  }
  return {
    ...frame,
    position: { ...position, y },
    supportTopYMeters: floor,
    collision: hit ? "ceiling" : frame.collision,
    motion: {
      ...air,
      vy,
      peak,
      phase: vy > 0 ? "jumping" : "falling",
      coyote: Math.max(0, air.coyote - dt),
    },
  }
}

function steerAir(air: PlayerAir, steer: PlayerInputDirection | null) {
  const control = air.tuning.airControl
  if (!steer || control === 0 || !air.remaining) return air
  // Steering window is a fraction of the unobstructed flight time.
  const cutoff = launchSpeed(air.tuning) * (1 - 2 * control)
  if (control < 1 && air.vy < cutoff) return air
  return { ...air, direction: steer }
}

export function playerAdvanceAir(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  air: PlayerAir,
  steer: PlayerInputDirection | null
): PlayerFrame {
  if (
    air.segment &&
    world.revision !== frame.revision &&
    edgeCollision(world, frame, air, air.segment)
  ) {
    const origin = voxelTileToWorldPosition(frame.tilePosition)
    // Only the horizontal edge was cancelled. Continue gravity and test
    // landing/ceiling at the last committed column on this very tick.
    return verticalStep(
      world,
      {
        ...frame,
        position: { ...origin, y: frame.position.y },
        orientationQuaternion: air.segment.orientation,
        collision: "world edit",
      },
      { ...air, segment: null, direction: null }
    )
  }
  const directed = steerAir(air, steer)
  if (air.segment) return advanceEdge(world, frame, directed, air.segment)
  if (!directed.direction || !directed.remaining)
    return verticalStep(world, frame, directed)
  const next = planEdge(world, { ...frame, motion: directed })
  const { motion } = next
  if (!motion.segment) return verticalStep(world, next, motion)
  return advanceEdge(world, next, motion, motion.segment)
}
