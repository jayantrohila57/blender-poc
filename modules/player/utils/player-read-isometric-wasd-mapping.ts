import type {
  PlayerKeyboardBindings,
  PlayerKeyboardDirectionBindings,
} from "@modules/player/player-input-preferences.types"
import { playerFormatGridAxisDelta } from "@modules/player/utils/player-format-grid-axis-delta"
import { playerIsometricCardinalToTileDelta } from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"

export type PlayerWasdMappingRow = {
  keys: string
  gridAxis: string
}

function keys(binding: PlayerKeyboardDirectionBindings) {
  return (
    [binding.primary, binding.secondary]
      .filter(Boolean)
      .map((code) => code?.replace(/^Key/, "").replace(/^Arrow/, ""))
      .join(" / ") || "Unbound"
  )
}

export function playerReadIsometricWasdMapping(
  keyboard: PlayerKeyboardBindings
): {
  w: PlayerWasdMappingRow
  a: PlayerWasdMappingRow
  s: PlayerWasdMappingRow
  d: PlayerWasdMappingRow
} {
  const wDelta = playerIsometricCardinalToTileDelta("up")
  const sDelta = playerIsometricCardinalToTileDelta("down")
  const dDelta = playerIsometricCardinalToTileDelta("right")
  const aDelta = playerIsometricCardinalToTileDelta("left")

  return {
    w: { keys: keys(keyboard.up), gridAxis: playerFormatGridAxisDelta(wDelta) },
    a: {
      keys: keys(keyboard.left),
      gridAxis: playerFormatGridAxisDelta(aDelta),
    },
    s: {
      keys: keys(keyboard.down),
      gridAxis: playerFormatGridAxisDelta(sDelta),
    },
    d: {
      keys: keys(keyboard.right),
      gridAxis: playerFormatGridAxisDelta(dDelta),
    },
  }
}
