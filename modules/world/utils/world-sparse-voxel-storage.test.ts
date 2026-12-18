import { createWorldSparseVoxelStorage } from "@modules/world/utils/world-sparse-voxel-storage"
import { describe, expect, it } from "vitest"

describe("createWorldSparseVoxelStorage", () => {
  it("omits air cells and clears on air write", () => {
    const storage = createWorldSparseVoxelStorage()
    const cell = { cellX: -1, cellY: 2, cellZ: 3 }

    storage.writeBlock(cell, "stone")
    expect(storage.readBlock(cell)).toBe("stone")

    storage.writeBlock(cell, "air")
    expect(storage.readBlock(cell)).toBeUndefined()
  })

  it("clearBlock returns whether a cell was stored", () => {
    const storage = createWorldSparseVoxelStorage()
    const cell = { cellX: 0, cellY: 0, cellZ: 0 }
    expect(storage.clearBlock(cell)).toBe(false)
    storage.writeBlock(cell, "dirt")
    expect(storage.clearBlock(cell)).toBe(true)
    expect(storage.clearBlock(cell)).toBe(false)
  })

  it("enumerates only stored cells including negatives", () => {
    const storage = createWorldSparseVoxelStorage()
    storage.writeBlock({ cellX: -2, cellY: -1, cellZ: 1 }, "grass")
    storage.writeBlock({ cellX: 3, cellY: 0, cellZ: -4 }, "stone")

    const entries: string[] = []
    storage.forEachOccupiedCell((cell, blockId) => {
      entries.push(`${cell.cellX},${cell.cellY},${cell.cellZ}:${blockId}`)
    })
    entries.sort()
    expect(entries).toEqual(["-2,-1,1:grass", "3,0,-4:stone"])
  })
})