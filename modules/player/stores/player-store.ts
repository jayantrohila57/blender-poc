import { PLAYER_WORLD } from "@modules/player/player.constants"
import type {
  PlayerFrame,
  PlayerMotion,
  PlayerPosition,
} from "@modules/player/player.types"
import {
  PLAYER_MOTION_DEFAULTS,
  type PlayerTuning,
} from "@modules/player/player-physics.constants"
import { create } from "zustand"

export type PlayerStore = PlayerFrame & {
  velocity: PlayerPosition
}

export const PLAYER_INITIAL_FRAME: PlayerStore = {
  tilePosition: PLAYER_WORLD.initialTile,
  position: PLAYER_WORLD.initialPosition,
  orientationQuaternion: { x: 0, y: 0, z: 0, w: 1 },
  motion: { phase: "respawning" },
  velocity: { x: 0, y: 0, z: 0 },
  supportTopYMeters: null,
  collision: null,
  revision: -1,
}

export function playerGrounded(motion: PlayerMotion) {
  return (
    motion.phase === "idle" ||
    motion.phase === "landing" ||
    motion.phase === "blocked"
  )
}

export function playerCanJump(motion: PlayerMotion) {
  return (
    playerGrounded(motion) || (motion.phase === "falling" && motion.coyote > 0)
  )
}

export const usePlayerStore = create<PlayerStore>(() => PLAYER_INITIAL_FRAME)
export const usePlayerTuning = create<PlayerTuning>(
  () => PLAYER_MOTION_DEFAULTS
)
