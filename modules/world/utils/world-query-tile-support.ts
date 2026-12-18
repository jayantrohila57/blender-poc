import {
  type VoxelTileCoord,
  voxelCellTopSurfaceYMeters,
  voxelGetBlockDefinition,
} from "@modules/voxel"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"

const SUPPORT_SCAN_MAX_CELL_Y = 0

/** Top world Y of the highest collision-enabled block in a vertical column at the tile index. */
export function worldQueryTileSupportTopYMeters(
  context: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord
): number | null {
  let top: number | null = null

  for (
    let cellY = WORLD_FLOOR_CELL_Y;
    cellY <= SUPPORT_SCAN_MAX_CELL_Y;
    cellY += 1
  ) {
    const blockId = context.getBlockId({
      cellX: tile.tileX,
      cellY,
      cellZ: tile.tileZ,
    })
    if (!voxelGetBlockDefinition(blockId).physical.collision) {
      continue
    }
    const surfaceY = voxelCellTopSurfaceYMeters({
      cellX: tile.tileX,
      cellY,
      cellZ: tile.tileZ,
    })
    top = top === null ? surfaceY : Math.max(top, surfaceY)
  }

  return top
}

export function worldQueryColumnSupportTopYMeters(
  context: WorldVoxelRollValidationContext,
  cellX: number,
  cellZ: number
): number | null {
  return worldQueryTileSupportTopYMeters(context, {
    tileX: cellX,
    tileZ: cellZ,
  })
}

export function worldQueryTileHasSupport(
  context: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord
): boolean {
  return worldQueryTileSupportTopYMeters(context, tile) !== null
}
