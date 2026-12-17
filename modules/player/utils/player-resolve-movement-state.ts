import { PLAYER_WORLD } from "@modules/player/player.constants"
import type { PlayerMovementState } from "@modules/player/player.types"

export function playerResolveMovementState(
  speedMetersPerSecond: number
): PlayerMovementState {
  if (speedMetersPerSecond < PLAYER_WORLD.idleSpeedThresholdMetersPerSecond) {
    return "idle"
  }

  return "moving"
}
