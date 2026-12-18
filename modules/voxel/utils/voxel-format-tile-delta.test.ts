import { voxelFormatTileDelta } from "@modules/voxel/utils/voxel-format-tile-delta"
import { describe, expect, it } from "vitest"

describe("voxelFormatTileDelta", () => {
  it.each([
    [{ tileX: 1, tileZ: 0 }, "+X"],
    [{ tileX: -1, tileZ: 0 }, "−X"],
    [{ tileX: 0, tileZ: 1 }, "+Z"],
    [{ tileX: 0, tileZ: -1 }, "−Z"],
  ] as const)("formats %o as %s", (delta, label) => {
    expect(voxelFormatTileDelta(delta)).toBe(label)
  })

  it("returns ? for non-rook deltas", () => {
    expect(voxelFormatTileDelta({ tileX: 1, tileZ: 1 })).toBe("?")
  })
})