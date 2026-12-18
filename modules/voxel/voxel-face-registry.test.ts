import { voxelCellNeighbor } from "@modules/voxel/utils/voxel-cell-neighbor"
import {
  VOXEL_FACE_BY_ID,
  VOXEL_FACE_IDS,
  voxelGetOppositeFaceId,
  voxelValidateFaceRegistry,
} from "@modules/voxel/voxel-face-registry"
import { describe, expect, it } from "vitest"

describe("voxel face registry", () => {
  it("validates six unique faces with reciprocal opposites", () => {
    expect(() => voxelValidateFaceRegistry()).not.toThrow()
    expect(VOXEL_FACE_IDS).toHaveLength(6)
    expect(new Set(VOXEL_FACE_IDS).size).toBe(6)
  })

  it("maps opposite faces in pairs", () => {
    for (const faceId of VOXEL_FACE_IDS) {
      const opposite = voxelGetOppositeFaceId(faceId)
      expect(voxelGetOppositeFaceId(opposite)).toBe(faceId)
    }
  })

  it("steps to neighbouring cell coordinates", () => {
    const origin = { cellX: 2, cellY: 3, cellZ: 4 }
    expect(voxelCellNeighbor(origin, "positiveX")).toEqual({
      cellX: 3,
      cellY: 3,
      cellZ: 4,
    })
    expect(voxelCellNeighbor(origin, "negativeY")).toEqual({
      cellX: 2,
      cellY: 2,
      cellZ: 4,
    })
    const face = VOXEL_FACE_BY_ID.positiveZ
    const neighbor = voxelCellNeighbor(origin, face.id)
    const back = voxelCellNeighbor(neighbor, face.oppositeFaceId)
    expect(back).toEqual(origin)
  })
})
