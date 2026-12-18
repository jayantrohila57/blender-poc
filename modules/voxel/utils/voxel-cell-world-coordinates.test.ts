import {
  voxelCellBottomSurfaceYMeters,
  voxelCellToWorldPosition,
  voxelCellTopSurfaceYMeters,
  voxelWorldToCellCoord,
} from "@modules/voxel/utils/voxel-cell-world-coordinates"
import { describe, expect, it } from "vitest"

describe("voxelCellToWorldPosition", () => {
  it("maps cell centre in unit metres", () => {
    expect(voxelCellToWorldPosition({ cellX: 0, cellY: 0, cellZ: 0 })).toEqual({
      x: 0.5,
      y: 0.5,
      z: 0.5,
    })
  })

  it("supports negative cell indices", () => {
    expect(
      voxelCellToWorldPosition({ cellX: -10, cellY: -1, cellZ: 9 })
    ).toEqual({
      x: -9.5,
      y: -0.5,
      z: 9.5,
    })
  })
})

describe("voxelWorldToCellCoord", () => {
  it("inverts centre positions", () => {
    const cell = { cellX: 3, cellY: -2, cellZ: -4 }
    expect(voxelWorldToCellCoord(voxelCellToWorldPosition(cell))).toEqual(cell)
  })

  it("uses floor for points inside a cell", () => {
    expect(
      voxelWorldToCellCoord({ x: 0.99, y: -0.01, z: -10.001 })
    ).toEqual({
      cellX: 0,
      cellY: -1,
      cellZ: -11,
    })
  })
})

describe("floor layer cellY = -1", () => {
  const floorCell = { cellX: 0, cellY: -1, cellZ: 0 }

  it("has upper surface at world y = 0", () => {
    expect(voxelCellTopSurfaceYMeters(floorCell)).toBe(0)
    expect(voxelCellBottomSurfaceYMeters(floorCell)).toBe(-1)
  })
})