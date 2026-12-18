import { worldDeriveTileCount } from "@modules/world/utils/world-derive-tile-count"
import { describe, expect, it } from "vitest"

describe("worldDeriveTileCount", () => {
  it("multiplies floor divisions along width and depth", () => {
    expect(worldDeriveTileCount(10, 8, 2)).toBe(20)
  })

  it("returns zero when tile size is non-positive", () => {
    expect(worldDeriveTileCount(10, 10, 0)).toBe(0)
    expect(worldDeriveTileCount(10, 10, -1)).toBe(0)
  })
})