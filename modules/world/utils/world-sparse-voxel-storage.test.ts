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
})