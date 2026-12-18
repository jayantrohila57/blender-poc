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

const MOVEMENT_STATE_LABELS: Record<PlayerMovementState, string> = {
  falling: "Falling",
  idle: "Idle",
  rolling: "Rolling",
  settling: "Settling",
}

export function playerFormatMovementState(state: PlayerMovementState): string {
  return MOVEMENT_STATE_LABELS[state]
}
