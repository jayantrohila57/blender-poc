import {
  VOXEL_BLOCK,
  VOXEL_FACE_IDS,
  type VoxelBlockId,
  type VoxelCellCoord,
  voxelCellNeighbor,
} from "@modules/voxel"
import { worldAssertIntegerCellCoord } from "@modules/world/utils/world-assert-integer-cell-coord"
import { worldAssertVoxelBlockId } from "@modules/world/utils/world-assert-voxel-block-id"
import { WorldChunkStorage } from "@modules/world/utils/world-sparse-voxel-storage"
import type {
  WorldVoxelCellNeighbors,
  WorldVoxelCellSnapshot,
  WorldVoxelChangeListener,
  WorldVoxelStorage,
  WorldVoxelVolume,
} from "@modules/world/world-voxel.types"

export function createWorldVoxelVolume(
  storage: WorldVoxelStorage = new WorldChunkStorage()
): WorldVoxelVolume {
  // Legacy backends retain write-through semantics, with a one-time chunk index.
  const chunks =
    storage instanceof WorldChunkStorage ? storage : new WorldChunkStorage()
  if (storage !== chunks) {
    storage.forEachOccupiedCell((cell, id) => chunks.writeBlock(cell, id))
  }
  let revision = 0
  let batchDepth = 0
  let pending = false
  const listeners = new Set<WorldVoxelChangeListener>()

  function changed(): void {
    pending = true
    if (batchDepth > 0) return
    pending = false
    revision += 1
    const event = { revision }
    for (const listener of listeners) {
      listener(event)
    }
  }

  function replaceBlock(
    cell: VoxelCellCoord,
    blockId: VoxelBlockId
  ): VoxelBlockId {
    if (storage !== chunks) {
      worldAssertIntegerCellCoord(cell)
      worldAssertVoxelBlockId(blockId)
      if ((chunks.readBlock(cell) ?? VOXEL_BLOCK.AIR) === blockId)
        return blockId
      if (blockId === VOXEL_BLOCK.AIR) storage.clearBlock(cell)
      else storage.writeBlock(cell, blockId)
    }
    const previous = chunks.replaceBlock(cell, blockId)
    if (previous !== blockId) changed()
    return previous
  }

  return {
    getBlockId(cell) {
      worldAssertIntegerCellCoord(cell)
      return chunks.readLoadedBlock(cell) ?? VOXEL_BLOCK.AIR
    },
    getSolidTops(x, z) {
      return chunks.columns.getSolidTops(x, z)
    },
    firstSolidTile(bounds) {
      return chunks.columns.firstSolidTile(bounds)
    },
    getChunks() {
      return chunks.getChunks()
    },
    setChunkLoaded(key, loaded) {
      if (chunks.setChunkLoaded(key, loaded)) changed()
    },
    forEachChunkCell(key, visitor) {
      chunks.forEachChunkCell(key, visitor)
    },
    batch(fn) {
      batchDepth++
      try {
        fn()
      } finally {
        batchDepth--
        if (!batchDepth && pending) changed()
      }
    },
    placeBlock(cell, blockId) {
      replaceBlock(cell, blockId)
    },
    replaceBlock,
    removeBlock(cell) {
      return replaceBlock(cell, VOXEL_BLOCK.AIR) !== VOXEL_BLOCK.AIR
    },

    isOccupied(cell) {
      worldAssertIntegerCellCoord(cell)
      return chunks.readLoadedBlock(cell) !== undefined
    },

    getNeighbors(cell) {
      worldAssertIntegerCellCoord(cell)
      const neighbors = {} as WorldVoxelCellNeighbors
      for (const faceId of VOXEL_FACE_IDS) {
        const neighborCell = voxelCellNeighbor(cell, faceId)
        neighbors[faceId] = {
          cell: neighborCell,
          blockId: chunks.readLoadedBlock(neighborCell) ?? VOXEL_BLOCK.AIR,
        }
      }
      return neighbors
    },

    forEachOccupiedCell(visitor) {
      chunks.forEachOccupiedCell(visitor)
    },
    getStoredBlockCounts() {
      return chunks.getStoredBlockCounts()
    },

    getRevision() {
      return revision
    },

    createSnapshot() {
      const occupiedCells: WorldVoxelCellSnapshot[] = []
      for (const { key, loaded } of chunks.getChunks()) {
        if (!loaded) continue
        chunks.forEachChunkCell(key, (cell, blockId) => {
          occupiedCells.push({ cell, blockId })
        })
      }
      return { revision, occupiedCells }
    },

    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
