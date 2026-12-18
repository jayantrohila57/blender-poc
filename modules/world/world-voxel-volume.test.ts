import { VOXEL_FACE_IDS } from "@modules/voxel"
import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import { createWorldSparseVoxelStorage } from "@modules/world/utils/world-sparse-voxel-storage"
import { describe, expect, it } from "vitest"

describe("WorldVoxelVolume", () => {
  const volume = createWorldVoxelVolume()

  it("returns air for empty cells including negatives and elevation", () => {
    expect(volume.getBlockId({ cellX: -4, cellY: 12, cellZ: -1 })).toBe("air")
    expect(volume.isOccupied({ cellX: -4, cellY: 12, cellZ: -1 })).toBe(false)
  })

  it("places, retrieves, and replaces blocks", () => {
    const cell = { cellX: 1, cellY: 0, cellZ: -2 }
    volume.placeBlock(cell, "stone")
    expect(volume.getBlockId(cell)).toBe("stone")
    expect(volume.isOccupied(cell)).toBe(true)

    const previous = volume.replaceBlock(cell, "grass")
    expect(previous).toBe("stone")
    expect(volume.getBlockId(cell)).toBe("grass")
  })

  it("removes blocks and treats removal as air", () => {
    const cell = { cellX: 0, cellY: 3, cellZ: 0 }
    volume.placeBlock(cell, "dirt")
    expect(volume.removeBlock(cell)).toBe(true)
    expect(volume.removeBlock(cell)).toBe(false)
    expect(volume.getBlockId(cell)).toBe("air")
  })

  it("placing air clears storage without retaining the cell", () => {
    const cell = { cellX: 5, cellY: -1, cellZ: 5 }
    volume.placeBlock(cell, "wood")
    volume.placeBlock(cell, "air")
    expect(volume.isOccupied(cell)).toBe(false)
    expect(volume.getBlockId(cell)).toBe("air")
  })

  it("reports six neighbours with registry step coordinates", () => {
    const origin = { cellX: 0, cellY: 1, cellZ: 0 }
    volume.placeBlock({ cellX: 1, cellY: 1, cellZ: 0 }, "glass")
    volume.placeBlock({ cellX: 0, cellY: 2, cellZ: 0 }, "water")

    const neighbors = volume.getNeighbors(origin)
    expect(VOXEL_FACE_IDS).toHaveLength(6)
    expect(neighbors.positiveX.blockId).toBe("glass")
    expect(neighbors.positiveX.cell).toEqual({
      cellX: 1,
      cellY: 1,
      cellZ: 0,
    })
    expect(neighbors.positiveY.blockId).toBe("water")
    expect(neighbors.negativeZ.blockId).toBe("air")
  })

  it("rejects non-integer coordinates", () => {
    expect(() => volume.getBlockId({ cellX: 1.5, cellY: 0, cellZ: 0 })).toThrow(
      /cellX must be an integer/
    )
    expect(() =>
      volume.placeBlock({ cellX: 0, cellY: Number.NaN, cellZ: 0 }, "stone")
    ).toThrow(/cellY/)
  })

  it("rejects unknown block ids", () => {
    expect(() =>
      volume.placeBlock(
        { cellX: 0, cellY: 0, cellZ: 0 },
        "not-a-block" as "stone"
      )
    ).toThrow(/Unknown voxel block id/)
  })

  it("accepts injected storage backends", () => {
    const storage = createWorldSparseVoxelStorage()
    const custom = createWorldVoxelVolume(storage)
    custom.placeBlock({ cellX: -8, cellY: 4, cellZ: 9 }, "leaves")
    expect(storage.readBlock({ cellX: -8, cellY: 4, cellZ: 9 })).toBe("leaves")
    expect(custom.getBlockId({ cellX: -8, cellY: 4, cellZ: 9 })).toBe("leaves")
  })
})
