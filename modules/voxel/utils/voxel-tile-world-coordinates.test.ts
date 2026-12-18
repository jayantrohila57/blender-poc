import {
  voxelTileToWorldPosition,
  voxelWorldToTilePosition,
} from "@modules/voxel/utils/voxel-tile-world-coordinates"
import { describe, expect, it } from "vitest"

describe("voxel tile world coordinates", () => {
  it("maps tile (0,0) to unit cube centre on the ground plane", () => {
    expect(voxelTileToWorldPosition({ tileX: 0, tileZ: 0 })).toEqual({
      x: 0.5,
      y: 0.5,
      z: 0.5,
    })
  })

  it("round-trips tile indices through world position on XZ", () => {
    const tile = { tileX: -3, tileZ: 7 }
    const world = voxelTileToWorldPosition(tile)
    expect(voxelWorldToTilePosition(world)).toEqual(tile)
  })
})
