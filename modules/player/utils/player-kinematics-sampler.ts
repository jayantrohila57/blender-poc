import { PLAYER_WORLD } from "@modules/player/player.constants"
import type { PlayerPosition } from "@modules/player/player.types"
import { playerSampleSpeedMetersPerSecond } from "@modules/player/stores/player-store"

let previousSamplePosition: PlayerPosition = {
  ...PLAYER_WORLD.initialPosition,
}

export function playerKinematicsResetSample(position: PlayerPosition): void {
  previousSamplePosition = { ...position }
}

export function playerKinematicsSampleSpeed(
  position: PlayerPosition,
  deltaSeconds: number
): number {
  const speed = playerSampleSpeedMetersPerSecond(
    position,
    previousSamplePosition,
    deltaSeconds
  )
  previousSamplePosition = { ...position }
  return speed
}
