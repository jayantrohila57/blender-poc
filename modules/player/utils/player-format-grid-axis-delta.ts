import type { PlayerTilePosition } from "@modules/player/player.types"

/** Human label for a rook step on the world grid (±X / ±Z). */
export function playerFormatGridAxisDelta(delta: PlayerTilePosition): string {
  if (delta.tileX === 1 && delta.tileZ === 0) {
    return "+X"
  }

  if (delta.tileX === -1 && delta.tileZ === 0) {
    return "−X"
  }

  if (delta.tileX === 0 && delta.tileZ === 1) {
    return "+Z"
  }

  if (delta.tileX === 0 && delta.tileZ === -1) {
    return "−Z"
  }

  return "?"
}
