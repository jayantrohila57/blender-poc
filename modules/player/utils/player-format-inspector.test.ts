import {
  playerFormatAxisMeters,
  playerFormatMovementState,
  playerFormatSpeedMetersPerSecond,
  playerFormatTileCoordinate,
} from "@modules/player/utils/player-format-inspector"
import { describe, expect, it } from "vitest"

describe("player format helpers", () => {
  it("formats numeric and state labels", () => {
    expect(playerFormatAxisMeters(1.234)).toBe("1.23")
    expect(playerFormatSpeedMetersPerSecond(3)).toBe("3.00 m/s")
    expect(playerFormatTileCoordinate(-4)).toBe("-4")
    expect(playerFormatMovementState("rolling")).toBe("Rolling")
  })
})