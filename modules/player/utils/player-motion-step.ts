import type { PlayerFrame } from "@modules/player/player.types"
import {
  PLAYER_PHYSICS,
  type PlayerTuning,
} from "@modules/player/player-physics.constants"
import {
  type PlayerStore,
  playerAwaitSpawn,
  playerCanJump,
  playerGrounded,
} from "@modules/player/stores/player-store"
import { playerReadMotionInput } from "@modules/player/utils/player-directional-input"
import {
  playerAdvanceAir,
  playerBeginFall,
  playerBeginJump,
} from "@modules/player/utils/player-physics-vertical-step"
import {
  playerAdvanceRoll,
  playerStartRoll,
} from "@modules/player/utils/player-roll-step"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import {
  type WorldVoxelRollValidationContext,
  worldQueryTileCeilingYMeters,
  worldQueryTileSupportTopYMeters,
} from "@modules/world"

const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
const { dt } = PLAYER_PHYSICS

function reconcile(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  tuning: PlayerTuning
): PlayerFrame {
  const { motion, tilePosition } = frame
  const y =
    motion.phase === "rolling" || motion.phase === "climbing"
      ? motion.origin.y
      : frame.position.y
  const feet = y - half
  if (worldQueryTileCeilingYMeters(world, tilePosition, feet) < y + half) {
    return playerAwaitSpawn({ ...frame, collision: "world edit" })
  }
  const support = worldQueryTileSupportTopYMeters(world, tilePosition, feet)
  const current = { ...frame, supportTopYMeters: support }
  if (playerGrounded(motion) && support !== feet)
    return playerBeginFall(current, tuning)
  return current
}

function advance(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  tuning: PlayerTuning
): PlayerFrame {
  const { motion } = frame
  const input = playerReadMotionInput(motion, playerCanJump(motion), dt)
  if (input.jump) return playerBeginJump(frame, tuning, input.direction)
  switch (motion.phase) {
    case "rolling":
    case "climbing":
      return playerAdvanceRoll(world, frame, motion, tuning)
    case "jumping":
    case "falling":
      return playerAdvanceAir(world, frame, motion, input.direction)
    case "idle":
    case "landing":
    case "blocked":
      if (
        motion.phase === "blocked" &&
        motion.direction === input.direction &&
        motion.tuning === tuning &&
        frame.revision === world.revision
      )
        return frame
      if (input.direction)
        return playerStartRoll(world, frame, input.direction, tuning)
      return motion.phase === "idle"
        ? frame
        : { ...frame, motion: { phase: "idle" } }
    case "respawning":
      return frame
  }
}

function stepVelocity(previous: PlayerFrame, next: PlayerFrame) {
  const { motion, position } = next
  if (playerGrounded(motion) || motion.phase === "respawning")
    return { x: 0, y: 0, z: 0 }
  const air =
    motion.phase === "jumping" || motion.phase === "falling" ? motion : null
  // Snapping an interrupted edge back to its column isn't lateral travel.
  if (air && !air.segment && next.tilePosition === previous.tilePosition)
    return { x: 0, y: air.vy, z: 0 }
  return {
    x: (position.x - previous.position.x) / dt,
    y: air?.vy ?? (position.y - previous.position.y) / dt,
    z: (position.z - previous.position.z) / dt,
  }
}

export function playerMotionStep(
  world: WorldVoxelRollValidationContext,
  previous: PlayerStore,
  tuning: PlayerTuning
): PlayerStore {
  const changed = previous.revision !== world.revision
  const frame = changed ? reconcile(world, previous, tuning) : previous
  const next = advance(world, frame, tuning)
  if (next === previous) return previous
  return {
    ...next,
    revision: world.revision,
    velocity: stepVelocity(previous, next),
  }
}
