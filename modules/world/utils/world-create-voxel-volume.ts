import {
  VOXEL_FACE_IDS,
  type VoxelBlockId,
  type VoxelCellCoord,
  voxelCellNeighbor,
} from "@modules/voxel"
import { worldAssertIntegerCellCoord } from "@modules/world/utils/world-assert-integer-cell-coord"
import { worldAssertVoxelBlockId } from "@modules/world/utils/world-assert-voxel-block-id"
import { createWorldSparseVoxelStorage } from "@modules/world/utils/world-sparse-voxel-storage"
import type {
  WorldVoxelCellNeighbors,
  WorldVoxelStorage,
  WorldVoxelVolume,
} from "@modules/world/world-voxel.types"

function worldResolveBlockId(
  storage: WorldVoxelStorage,
  cell: VoxelCellCoord
): VoxelBlockId {
  return storage.readBlock(cell) ?? "air"
}

export function createWorldVoxelVolume(
  storage: WorldVoxelStorage = createWorldSparseVoxelStorage()
): WorldVoxelVolume {
  return {
    getBlockId(cell) {
      worldAssertIntegerCellCoord(cell)
      return worldResolveBlockId(storage, cell)
    },

    placeBlock(cell, blockId) {
      worldAssertIntegerCellCoord(cell)
      worldAssertVoxelBlockId(blockId)
      storage.writeBlock(cell, blockId)
    },

    replaceBlock(cell, blockId) {
      worldAssertIntegerCellCoord(cell)
      worldAssertVoxelBlockId(blockId)
      const previous = worldResolveBlockId(storage, cell)
      storage.writeBlock(cell, blockId)
      return previous
    },

    removeBlock(cell) {
      worldAssertIntegerCellCoord(cell)
      return storage.clearBlock(cell)
    },

    isOccupied(cell) {
      worldAssertIntegerCellCoord(cell)
      return storage.readBlock(cell) !== undefined
    },

    getNeighbors(cell) {
      worldAssertIntegerCellCoord(cell)
      const neighbors = {} as WorldVoxelCellNeighbors
      for (const faceId of VOXEL_FACE_IDS) {
        const neighborCell = voxelCellNeighbor(cell, faceId)
        neighbors[faceId] = {
          cell: neighborCell,
          blockId: worldResolveBlockId(storage, neighborCell),
        }
      }
      return neighbors
    },
  }
}
