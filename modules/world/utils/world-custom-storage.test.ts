import type { VoxelBlockId, VoxelCellCoord } from "@modules/voxel"
import { worldVoxelEncodeCellKey } from "@modules/world/utils/world-voxel-encode-cell-key"
import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import type { WorldVoxelStorage } from "@modules/world/world-voxel.types"
import { describe, expect, it } from "vitest"

function createRecordingStorage(): WorldVoxelStorage & {
  enumerateCalls: number
} {
  const blocks = new Map<string, VoxelBlockId>()
  const api: WorldVoxelStorage & { enumerateCalls: number } = {
    enumerateCalls: 0,
    readBlock(cell) {
      return blocks.get(worldVoxelEncodeCellKey(cell))
    },
    writeBlock(cell, blockId) {
      const key = worldVoxelEncodeCellKey(cell)
      if (blockId === "air") {
        blocks.delete(key)
        return
      }
      blocks.set(key, blockId)
    },
    clearBlock(cell) {
      return blocks.delete(worldVoxelEncodeCellKey(cell))
    },
    forEachOccupiedCell(visitor) {
      api.enumerateCalls += 1
      for (const [key, blockId] of blocks) {
        const [cellX, cellY, cellZ] = key.split(",").map(Number)
        visitor({ cellX, cellY, cellZ }, blockId)
      }
    },
  }
  return api
}

describe("custom WorldVoxelStorage implementations", () => {
  it("works with injected backends and enumeration", () => {
    const storage = createRecordingStorage()
    const volume = createWorldVoxelVolume(storage)

    volume.placeBlock({ cellX: -4, cellY: -1, cellZ: 2 }, "leaves")
    expect(storage.readBlock({ cellX: -4, cellY: -1, cellZ: 2 })).toBe(
      "leaves"
    )

    const collected: VoxelCellCoord[] = []
    volume.forEachOccupiedCell((cell) => {
      collected.push(cell)
    })
    expect(collected).toEqual([{ cellX: -4, cellY: -1, cellZ: 2 }])
    expect(storage.enumerateCalls).toBeGreaterThan(0)
  })
})