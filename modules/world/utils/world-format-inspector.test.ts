import {
  worldFormatGridVisibility,
  worldFormatMeters,
  worldFormatTileCount,
} from "@modules/world/utils/world-format-inspector"
import { describe, expect, it } from "vitest"

describe("world format helpers", () => {
  it("formats meters and tile counts", () => {
    expect(worldFormatMeters(12.345)).toBe("12.35 m")
    expect(worldFormatTileCount(42)).toBe("42")
  })

  it("formats grid visibility labels", () => {
    expect(worldFormatGridVisibility(true)).toBe("Visible")
    expect(worldFormatGridVisibility(false)).toBe("Hidden")
  })
})