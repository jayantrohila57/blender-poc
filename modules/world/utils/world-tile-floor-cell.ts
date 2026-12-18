import type { VoxelTileCoord } from "@modules/voxel"
import type { VoxelCellCoord } from "@modules/voxel"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"

/** Horizontal tile index → floor-layer voxel cell (`cellY = WORLD_FLOOR_CELL_Y`). */
export function worldTileToFloorCellCoord(tile: VoxelTileCoord): VoxelCellCoord {
  return {
    cellX: tile.tileX,
    cellY: WORLD_FLOOR_CELL_Y,
    cellZ: tile.tileZ,
  }
}

/** Voxel cell occupied by the player cube body when centred on a tile (y ∈ [0, 1]). */
export function worldTileToSpawnBodyCellCoord(tile: VoxelTileCoord): VoxelCellCoord {
  return {
    cellX: tile.tileX,
    cellY: 0,
    cellZ: tile.tileZ,
  }
}