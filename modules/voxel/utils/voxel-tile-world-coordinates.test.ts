import {
  voxelAddTileDelta,
  voxelLerpWorldBetweenTiles,
  voxelLerpWorldPosition,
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

  it("lerps between tiles and clamps progress", () => {
    const from = { tileX: 0, tileZ: 0 }
    const to = { tileX: 2, tileZ: 0 }
    expect(voxelLerpWorldBetweenTiles(from, to, 0.5).x).toBeCloseTo(1.5)
    expect(voxelLerpWorldBetweenTiles(from, to, -1).x).toBeCloseTo(0.5)
    expect(voxelLerpWorldBetweenTiles(from, to, 2).x).toBeCloseTo(2.5)
  })

  it("lerps world positions including Y", () => {
    const a = { x: 0, y: 0, z: 0 }
    const b = { x: 2, y: 4, z: -2 }
    expect(voxelLerpWorldPosition(a, b, 0.25)).toEqual({
      x: 0.5,
      y: 1,
      z: -0.5,
    })
  })

  it("adds rook tile deltas", () => {
    expect(voxelAddTileDelta({ tileX: 1, tileZ: -2 }, { tileX: 0, tileZ: 1 })).toEqual({
      tileX: 1,
      tileZ: -1,
    })
  })
})
