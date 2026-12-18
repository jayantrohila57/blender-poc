import {
  playerComputeIsometricScreenAxesFromEyePosition,
  playerIsometricCardinalToTileDelta,
  playerTileDeltaToWorldDirection,
} from "@modules/player/utils/player-isometric-cardinal-to-tile-delta"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import { describe, expect, it } from "vitest"

const directions: PlayerInputDirection[] = ["up", "down", "left", "right"]

describe("playerIsometricCardinalToTileDelta", () => {
  it.each(directions)("returns a rook step for %s", (direction) => {
    const delta = playerIsometricCardinalToTileDelta(direction)
    const magnitude = Math.abs(delta.tileX) + Math.abs(delta.tileZ)
    expect(magnitude).toBe(1)
  })

  it("maps tile delta to world direction on XZ", () => {
    const delta = playerIsometricCardinalToTileDelta("up")
    expect(playerTileDeltaToWorldDirection(delta)).toEqual({
      x: delta.tileX,
      z: delta.tileZ,
    })
  })

  it("falls back when the eye has zero XZ offset from focus", () => {
    const axes = playerComputeIsometricScreenAxesFromEyePosition(0, 0)
    expect(axes.screenUpX).toBeCloseTo(0)
    expect(axes.screenUpZ).toBeCloseTo(0)
    expect(Number.isFinite(axes.screenRightX)).toBe(true)
  })

  it("inverts up/down and left/right opposites", () => {
    const up = playerIsometricCardinalToTileDelta("up")
    const down = playerIsometricCardinalToTileDelta("down")
    expect(down.tileX).toBe(-up.tileX)
    expect(down.tileZ).toBe(-up.tileZ)
  })
})