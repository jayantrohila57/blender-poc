import { PLAYER_WORLD } from "@modules/player/player.constants"
import type {
  PlayerFrame,
  PlayerMotion,
  PlayerPosition,
} from "@modules/player/player.types"
import {
  PLAYER_DRY,
  PLAYER_MOTION_DEFAULTS,
  type PlayerTuning,
} from "@modules/player/player-physics.constants"
import { voxelTileToWorldPosition } from "@modules/voxel"
import { create } from "zustand"

export type PlayerStore = PlayerFrame & {
  velocity: PlayerPosition
}

export const PLAYER_INITIAL_FRAME: PlayerStore = {
  tilePosition: PLAYER_WORLD.initialTile,
  position: PLAYER_WORLD.initialPosition,
  orientationQuaternion: { x: 0, y: 0, z: 0, w: 1 },
  motion: { phase: "respawning" },
  immersion: PLAYER_DRY,
  velocity: { x: 0, y: 0, z: 0 },
  supportTopYMeters: null,
  collision: null,
  revision: -1,
}

// Never leave an interrupted edge's partial turn or offset as a resting pose.
export function playerAwaitSpawn(frame: PlayerFrame): PlayerStore {
  const { motion, tilePosition, position } = frame
  const roll =
    motion.phase === "climbing" || motion.phase === "rolling" ? motion : null
  return {
    ...frame,
    position: roll?.origin ?? {
      ...voxelTileToWorldPosition(tilePosition),
      y: position.y,
    },
    orientationQuaternion: roll?.orientation ?? frame.orientationQuaternion,
    motion: { phase: "respawning" },
    immersion: PLAYER_DRY,
    velocity: PLAYER_INITIAL_FRAME.velocity,
    supportTopYMeters: null,
  }
}

export function playerGrounded(motion: PlayerMotion) {
  return (
    motion.phase === "idle" ||
    motion.phase === "landing" ||
    motion.phase === "blocked" ||
    motion.phase === "sliding"
  )
}

export function playerCanJump(motion: PlayerMotion) {
  return (
    playerGrounded(motion) ||
    motion.phase === "swimming" ||
    (motion.phase === "falling" && motion.coyote > 0)
  )
}

export const usePlayerStore = create<PlayerStore>(() => PLAYER_INITIAL_FRAME)
export const usePlayerTuning = create<PlayerTuning>(
  () => PLAYER_MOTION_DEFAULTS
)
