import type { PlayerMovementState } from "@modules/player/player.types"
import {
  PLAYER_MOTION_DEFAULTS,
  type PlayerTuning,
} from "@modules/player/player-physics.constants"
import { usePlayerTuning } from "@modules/player/stores/player-store"

const selectable = new Set<PlayerMovementState>([
  "rolling",
  "climbing",
  "jumping",
  "sliding",
  "swimming",
])

let allowed: ReadonlySet<PlayerMovementState> | null = null
let baseTuning: PlayerTuning = PLAYER_MOTION_DEFAULTS

/** Mandatory physics and recovery states are never subject to level restrictions. */
export function playerLevelMovementAllowed(
  state: PlayerMovementState
): boolean {
  return !selectable.has(state) || allowed === null || allowed.has(state)
}

export function playerGetLevelBaseTuning(): PlayerTuning {
  return baseTuning
}

export function playerSetLevelMovementPolicy(
  movements: readonly PlayerMovementState[] | null,
  overrides?: Partial<PlayerTuning>
): void {
  allowed = movements === null ? null : new Set(movements)
  baseTuning = { ...PLAYER_MOTION_DEFAULTS, ...overrides }
  usePlayerTuning.setState(baseTuning, true)
}
