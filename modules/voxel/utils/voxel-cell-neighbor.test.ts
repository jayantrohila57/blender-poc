import { VOXEL_FACE_IDS } from "@modules/voxel/voxel-face-registry"
import { voxelCellNeighbor } from "@modules/voxel/utils/voxel-cell-neighbor"
import { describe, expect, it } from "vitest"

describe("voxelCellNeighbor", () => {
  it("steps by one cell along each registered face", () => {
    const origin = { cellX: 2, cellY: -1, cellZ: 0 }

    for (const faceId of VOXEL_FACE_IDS) {
      const neighbor = voxelCellNeighbor(origin, faceId)
      const Manhattan =
        Math.abs(neighbor.cellX - origin.cellX) +
        Math.abs(neighbor.cellY - origin.cellY) +
        Math.abs(neighbor.cellZ - origin.cellZ)
      expect(Manhattan).toBe(1)
    }
  })

  it("applies negative-X delta for negativeX face", () => {
    expect(
      voxelCellNeighbor({ cellX: 0, cellY: 0, cellZ: 0 }, "negativeX")
    ).toEqual({ cellX: -1, cellY: 0, cellZ: 0 })
  })
})