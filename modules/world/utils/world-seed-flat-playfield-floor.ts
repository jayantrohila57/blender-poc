import type { VoxelBlockId } from "@modules/voxel"
import { worldDerivePlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldTileToFloorCellCoord } from "@modules/world/utils/world-tile-floor-cell"
import {
  WORLD_DEFAULT_FLOOR_BLOCK_ID,
  WORLD_FLOOR_CELL_Y,
} from "@modules/world/world.constants"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export type WorldSeedFlatPlayfieldFloorResult = {
  blockId: VoxelBlockId
  cellY: typeof WORLD_FLOOR_CELL_Y
  cellsPlaced: number
}

/** Fills the playable rectangle at `WORLD_FLOOR_CELL_Y` (400 cells on the default 20×20 field). */
export function worldSeedFlatPlayfieldFloor(
  volume: WorldVoxelVolume,
  blockId: VoxelBlockId = WORLD_DEFAULT_FLOOR_BLOCK_ID
): WorldSeedFlatPlayfieldFloorResult {
  const bounds = worldDerivePlayableTileBounds()
  let cellsPlaced = 0

  for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX += 1) {
    for (let tileZ = bounds.minTileZ; tileZ <= bounds.maxTileZ; tileZ += 1) {
      volume.placeBlock(worldTileToFloorCellCoord({ tileX, tileZ }), blockId)
      cellsPlaced += 1
    }
  }

  return {
    blockId,
    cellY: WORLD_FLOOR_CELL_Y,
    cellsPlaced,
  }
}
