import type { VoxelTileCoord } from "@modules/voxel"
import { voxelGetBlockDefinition } from "@modules/voxel"
import {
  worldTileToSpawnBodyCellCoord,
} from "@modules/world/utils/world-tile-floor-cell"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"

const HEADROOM_CELL_Y = 1

/** Body and headroom cells for a cube resting centred on a tile (flat-world milestone). */
export function worldQueryTileRestingBodyClearance(
  context: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord
): boolean {
  const body = worldTileToSpawnBodyCellCoord(tile)
  const bodyBlock = context.getBlockId(body)
  if (voxelGetBlockDefinition(bodyBlock).physical.collision) {
    return false
  }

  const headroomBlock = context.getBlockId({
    cellX: tile.tileX,
    cellY: HEADROOM_CELL_Y,
    cellZ: tile.tileZ,
  })
  return !voxelGetBlockDefinition(headroomBlock).physical.collision
}
