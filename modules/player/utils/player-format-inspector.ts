import type { PlayerMovementState } from "@modules/player/player.types"

export function playerFormatAxisMeters(value: number): string {
  return value.toFixed(2)
}

export function playerFormatSpeedMetersPerSecond(
  speedMetersPerSecond: number
): string {
  return `${speedMetersPerSecond.toFixed(2)} m/s`
}

export function playerFormatTileCoordinate(tile: number): string {
  return String(tile)
}

export function playerFormatMovementState(state: PlayerMovementState): string {
  if (state === "idle") {
    return "Idle"
  }

  if (state === "moving") {
    return "Moving"
  }

  return state
}
