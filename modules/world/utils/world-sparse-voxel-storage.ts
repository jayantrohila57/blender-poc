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
  }
}
