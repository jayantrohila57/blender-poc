import {
  VOXEL_FACE_IDS,
  type VoxelBlockId,
  type VoxelCellCoord,
  voxelCellNeighbor,
} from "@modules/voxel"
import { worldAssertIntegerCellCoord } from "@modules/world/utils/world-assert-integer-cell-coord"
import { worldAssertVoxelBlockId } from "@modules/world/utils/world-assert-voxel-block-id"
import { worldIsActiveRollMutationLocked } from "@modules/world/utils/world-roll-mutation-policy"
import { createWorldSparseVoxelStorage } from "@modules/world/utils/world-sparse-voxel-storage"
import type {
  WorldVoxelCellNeighbors,
  WorldVoxelCellSnapshot,
  WorldVoxelChangeListener,
  WorldVoxelSnapshot,
  WorldVoxelStorage,
  WorldVoxelVolume,
} from "@modules/world/world-voxel.types"

function worldResolveBlockId(
  storage: WorldVoxelStorage,
  cell: VoxelCellCoord
): VoxelBlockId {
  return storage.readBlock(cell) ?? "air"
}

function worldSnapshotFromStorage(
  storage: WorldVoxelStorage,
  revision: number
): WorldVoxelSnapshot {
  const occupiedCells: WorldVoxelCellSnapshot[] = []
  storage.forEachOccupiedCell((cell, blockId) => {
    occupiedCells.push({
      cell: {
        cellX: cell.cellX,
        cellY: cell.cellY,
        cellZ: cell.cellZ,
      },
      blockId,
    })
  })
  return {
    revision,
    occupiedCells,
  }
}

export function createWorldVoxelVolume(
  storage: WorldVoxelStorage = createWorldSparseVoxelStorage()
): WorldVoxelVolume {
  let revision = 0
  const listeners = new Set<WorldVoxelChangeListener>()

  function notifyIfChanged(changed: boolean): void {
    if (!changed) {
      return
    }
    revision += 1
    const event = { revision }
    for (const listener of listeners) {
      listener(event)
    }
  }

  function writeIfChanged(
    cell: VoxelCellCoord,
    blockId: VoxelBlockId
  ): boolean {
    const previous = storage.readBlock(cell)
    if (blockId === "air") {
      if (previous === undefined) {
        return false
      }
      storage.clearBlock(cell)
      return true
    }
    if (previous === blockId) {
      return false
    }
    storage.writeBlock(cell, blockId)
    return true
  }

  return {
    getBlockId(cell) {
      worldAssertIntegerCellCoord(cell)
      return worldResolveBlockId(storage, cell)
    },

    placeBlock(cell, blockId) {
      worldAssertIntegerCellCoord(cell)
      worldAssertVoxelBlockId(blockId)
      if (worldIsActiveRollMutationLocked()) {
        return
      }
      notifyIfChanged(writeIfChanged(cell, blockId))
    },

    replaceBlock(cell, blockId) {
      worldAssertIntegerCellCoord(cell)
      worldAssertVoxelBlockId(blockId)
      if (worldIsActiveRollMutationLocked()) {
        return worldResolveBlockId(storage, cell)
      }
      const previous = worldResolveBlockId(storage, cell)
      notifyIfChanged(writeIfChanged(cell, blockId))
      return previous
    },

    removeBlock(cell) {
      worldAssertIntegerCellCoord(cell)
      if (worldIsActiveRollMutationLocked()) {
        return false
      }
      const changed = writeIfChanged(cell, "air")
      notifyIfChanged(changed)
      return changed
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

    forEachOccupiedCell(visitor) {
      storage.forEachOccupiedCell(visitor)
    },

    getRevision() {
      return revision
    },

    createSnapshot() {
      return worldSnapshotFromStorage(storage, revision)
    },

    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
