import { worldVoxelEncodeCellKey } from "@modules/world/utils/world-voxel-encode-cell-key"
import { describe, expect, it } from "vitest"

describe("worldVoxelEncodeCellKey", () => {
  it("encodes signed integer triples", () => {
    expect(worldVoxelEncodeCellKey({ cellX: -2, cellY: 0, cellZ: 5 })).toBe(
      "-2,0,5"
    )
  })
})