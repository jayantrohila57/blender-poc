import { playerFormatGridAxisDelta } from "@modules/player/utils/player-format-grid-axis-delta"
import {
  PLAYER_ISOMETRIC_ROOK_UP,
  playerIsometricCardinalToTileDelta,
} from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"

export type PlayerWasdMappingRow = {
  keys: string
  gridAxis: string
}

function playerNegateDelta(delta: { tileX: number; tileZ: number }): {
  tileX: number
  tileZ: number
} {
  return { tileX: -delta.tileX, tileZ: -delta.tileZ }
}

/** Fixed mapping for UI (same logic as movement / roll). */
export function playerReadIsometricWasdMapping(): {
  w: PlayerWasdMappingRow
  a: PlayerWasdMappingRow
  s: PlayerWasdMappingRow
  d: PlayerWasdMappingRow
} {
  const wDelta = playerIsometricCardinalToTileDelta("up")
  const sDelta = playerNegateDelta(PLAYER_ISOMETRIC_ROOK_UP)
  const dDelta = playerIsometricCardinalToTileDelta("right")
  const aDelta = playerIsometricCardinalToTileDelta("left")

  return {
    w: { keys: "W / ↑", gridAxis: playerFormatGridAxisDelta(wDelta) },
    a: { keys: "A / ←", gridAxis: playerFormatGridAxisDelta(aDelta) },
    s: { keys: "S / ↓", gridAxis: playerFormatGridAxisDelta(sDelta) },
    d: { keys: "D / →", gridAxis: playerFormatGridAxisDelta(dDelta) },
  }
}
