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
import {
  playerReadMotionInput,
  playerRejectJumpBuffer,
} from "@modules/player/utils/player-directional-input"
import { playerLevelMovementAllowed } from "@modules/player/utils/player-level-policy"
import {
  playerAdvanceAir,
  playerBeginFall,
  playerBeginJump,
} from "@modules/player/utils/player-physics-vertical-step"
import { playerTryCommitResourceAction } from "@modules/player/utils/player-resource-action-bridge"
import {
  playerAdvanceRoll,
  playerStartRoll,
} from "@modules/player/utils/player-roll-step"
import {
  playerAdvanceSwim,
  playerBeginSwim,
  playerShouldSwim,
} from "@modules/player/utils/player-swim-step"
import { playerSampleImmersion } from "@modules/player/utils/player-terrain"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import {
  type WorldVoxelRollValidationContext,
  worldQueryTileCeilingYMeters,
  worldQueryTileSupportTopYMeters,
} from "@modules/world"

const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
const { dt } = PLAYER_PHYSICS

function immerse(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame
): PlayerFrame {
  return { ...frame, immersion: playerSampleImmersion(world, frame) }
}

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
  const current = immerse(world, { ...frame, supportTopYMeters: support })
  const buoyant =
    playerLevelMovementAllowed("swimming") &&
    playerShouldSwim(current.immersion)
  if (playerGrounded(motion) && support !== feet && buoyant)
    return playerBeginSwim(current, tuning)
  if (playerGrounded(motion) && support !== feet && !buoyant)
    return playerBeginFall(current, tuning)
  return current
}

function tryEnterSwim(frame: PlayerFrame, tuning: PlayerTuning): PlayerFrame {
  const { motion, immersion } = frame
  if (
    !playerLevelMovementAllowed("swimming") ||
    !playerShouldSwim(immersion) ||
    motion.phase === "swimming"
  )
    return frame
  if (
    motion.phase === "rolling" ||
    motion.phase === "climbing" ||
    motion.phase === "respawning"
  )
    return frame
  const vy =
    motion.phase === "jumping" || motion.phase === "falling" ? motion.vy : 0
  return playerBeginSwim(frame, tuning, vy)
}

function advanceSliding(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  motion: Extract<PlayerFrame["motion"], { phase: "sliding" }>,
  input: ReturnType<typeof playerReadMotionInput>,
  tuning: PlayerTuning
) {
  const idle = { ...frame, motion: { phase: "idle" as const } }
  if (!input.direction || input.direction !== motion.direction)
    return input.direction
      ? playerStartRoll(world, frame, input.direction, tuning)
      : idle
  if (motion.remaining <= 0) return idle
  return playerStartRoll(
    world,
    frame,
    motion.direction,
    tuning,
    motion.remaining
  )
}

function advanceGrounded(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  input: ReturnType<typeof playerReadMotionInput>,
  tuning: PlayerTuning
) {
  const { motion } = frame
  if (
    motion.phase !== "idle" &&
    motion.phase !== "landing" &&
    motion.phase !== "blocked"
  )
    return frame
  if (
    motion.phase === "blocked" &&
    input.direction === null &&
    motion.tuning === tuning &&
    frame.revision === world.revision
  )
    return frame
  if (
    motion.phase === "blocked" &&
    input.direction !== null &&
    input.direction !== motion.direction
  ) {
    return playerStartRoll(world, frame, input.direction, tuning)
  }
  if (input.direction)
    return playerStartRoll(world, frame, input.direction, tuning)
  if (motion.phase === "landing")
    return { ...frame, motion: { phase: "idle" as const } }
  return frame
}

function advance(
  world: WorldVoxelRollValidationContext,
  frame: PlayerFrame,
  tuning: PlayerTuning
): PlayerFrame {
  const stepped = immerse(world, tryEnterSwim(frame, tuning))
  const { motion } = stepped
  const input = playerReadMotionInput(motion, playerCanJump(motion), dt)
  if (
    input.jump &&
    motion.phase !== "swimming" &&
    playerLevelMovementAllowed("jumping")
  ) {
    if (!playerTryCommitResourceAction("jump")) {
      playerRejectJumpBuffer()
      return stepped
    }
    return playerBeginJump(stepped, tuning, input.direction)
  }
  switch (motion.phase) {
    case "rolling":
    case "climbing":
      return playerAdvanceRoll(world, stepped, motion, tuning)
    case "jumping":
    case "falling":
      return immerse(
        world,
        playerAdvanceAir(world, stepped, motion, input.direction)
      )
    case "swimming":
      return immerse(
        world,
        playerAdvanceSwim(world, stepped, motion, input, stepped.immersion)
      )
    case "sliding":
      return advanceSliding(world, stepped, motion, input, tuning)
    case "idle":
    case "landing":
    case "blocked":
      return advanceGrounded(world, stepped, input, tuning)
    case "respawning":
      return stepped
  }
}

function stepVelocity(previous: PlayerFrame, next: PlayerFrame) {
  const { motion, position } = next
  if (playerGrounded(motion) || motion.phase === "respawning")
    return { x: 0, y: 0, z: 0 }
  const air =
    motion.phase === "jumping" || motion.phase === "falling" ? motion : null
  const swim = motion.phase === "swimming" ? motion : null
  if (air && !air.segment && next.tilePosition === previous.tilePosition)
    return { x: 0, y: air.vy, z: 0 }
  if (swim && !swim.segment && next.tilePosition === previous.tilePosition)
    return { x: 0, y: swim.vy, z: 0 }
  return {
    x: (position.x - previous.position.x) / dt,
    y: air?.vy ?? swim?.vy ?? (position.y - previous.position.y) / dt,
    z: (position.z - previous.position.z) / dt,
  }
}

export function playerMotionStep(
  world: WorldVoxelRollValidationContext,
  previous: PlayerStore,
  tuning: PlayerTuning
): PlayerStore {
  const changed = previous.revision !== world.revision
  const frame = changed
    ? reconcile(world, previous, tuning)
    : immerse(world, previous)
  const next = advance(world, frame, tuning)
  if (next === previous) return previous
  return {
    ...next,
    revision: world.revision,
    velocity: stepVelocity(previous, next),
  }
}
