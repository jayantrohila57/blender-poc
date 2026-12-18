import type { PlayerMovementState } from "@modules/player/player.types"

export function playerMovementAcceptsBufferedRoll(
  movementState: PlayerMovementState
): boolean {
  return movementState === "idle"
}

export function playerMovementIsScriptedPhase(
  movementState: PlayerMovementState
): boolean {
  return movementState === "rolling" || movementState === "settling"
}
