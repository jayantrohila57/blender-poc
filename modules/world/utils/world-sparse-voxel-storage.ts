import type { VoxelBlockId } from "@modules/voxel"
import { worldVoxelEncodeCellKey } from "@modules/world/utils/world-voxel-encode-cell-key"
import type { WorldVoxelStorage } from "@modules/world/world-voxel.types"

/** In-memory sparse map; only non-air blocks are retained. */
export function createWorldSparseVoxelStorage(): WorldVoxelStorage {
  const blocks = new Map<string, VoxelBlockId>()

  return {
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
      for (const [key, blockId] of blocks) {
        const parts = key.split(",")
        const cellX = Number(parts[0])
        const cellY = Number(parts[1])
        const cellZ = Number(parts[2])
        visitor({ cellX, cellY, cellZ }, blockId)
      }
    },
  }
}
