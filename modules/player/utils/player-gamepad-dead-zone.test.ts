import {
  playerGamepadClampDeadZone,
  playerGamepadStickThresholdsFromDeadZone,
} from "@modules/player/utils/player-gamepad-dead-zone"
import { describe, expect, it } from "vitest"

describe("playerGamepadDeadZone", () => {
  it("clamps invalid numbers to defaults", () => {
    expect(playerGamepadClampDeadZone(Number.NaN)).toBe(0.45)
    expect(playerGamepadClampDeadZone(0.05)).toBe(0.2)
    expect(playerGamepadClampDeadZone(0.95)).toBe(0.75)
  })

  it("derives hysteresis exit threshold from dead zone", () => {
    const thresholds = playerGamepadStickThresholdsFromDeadZone(0.5)
    expect(thresholds.enterThreshold).toBe(0.5)
    expect(thresholds.exitThreshold).toBeLessThan(thresholds.enterThreshold)
  })
})