import {
  playerFormatAxisMeters,
  playerFormatDurationMs,
  playerFormatMovementState,
  playerFormatRollValidationAccepted,
  playerFormatRollValidationReason,
  playerFormatSpeedMetersPerSecond,
  playerFormatSupportTopYMeters,
  playerFormatTileCoordinate,
  playerFormatTraversalEligible,
} from "@modules/player/utils/player-format-inspector"
import { describe, expect, it } from "vitest"

describe("player format helpers", () => {
  it("formats numeric and state labels", () => {
    expect(playerFormatAxisMeters(1.234)).toBe("1.23")
    expect(playerFormatSpeedMetersPerSecond(3)).toBe("3.00 m/s")
    expect(playerFormatTileCoordinate(-4)).toBe("-4")
    expect(playerFormatMovementState("rolling")).toBe("Rolling")
    expect(playerFormatRollValidationAccepted(true)).toBe("Accepted")
    expect(playerFormatRollValidationAccepted(false)).toBe("Rejected")
    expect(playerFormatRollValidationReason("path-blocked")).toBe(
      "Path blocked"
    )
    expect(playerFormatRollValidationReason(null)).toBe("—")
    expect(playerFormatSupportTopYMeters(0)).toBe("0.00 m")
    expect(playerFormatSupportTopYMeters(null)).toBe("—")
    expect(playerFormatTraversalEligible(null)).toBe("—")
    expect(playerFormatTraversalEligible(true)).toBe("Yes")
    expect(playerFormatTraversalEligible(false)).toBe("No")
    expect(playerFormatRollValidationReason("custom-code")).toBe("custom-code")
    expect(playerFormatDurationMs(1.234)).toBe("1.23 ms")
  })
})