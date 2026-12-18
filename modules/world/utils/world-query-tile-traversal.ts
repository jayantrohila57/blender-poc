import type { VoxelTileCoord } from "@modules/voxel"
import { VOXEL_CUBE_BODY, voxelTileToWorldPosition } from "@modules/voxel"
import { worldTileIsInsidePlayableBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldQueryTileRestingBodyClearance } from "@modules/world/utils/world-query-tile-clearance"
import { worldQueryTileSupportTopYMeters } from "@modules/world/utils/world-query-tile-support"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"

/** Whether a cube may rest on the tile after a roll (support, clearance, playable bounds). */
export function worldQueryTileTraversalEligible(
  context: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord
): boolean {
  if (!worldTileIsInsidePlayableBounds(tile)) {
    return false
  }

  const supportTop = worldQueryTileSupportTopYMeters(context, tile)
  if (supportTop === null) {
    return false
  }

  const expectedCenterY =
    supportTop + VOXEL_CUBE_BODY.cubeHalfExtentMeters
  const nominalCenterY = voxelTileToWorldPosition(tile).y
  if (Math.abs(expectedCenterY - nominalCenterY) > 0.06) {
    return false
  }

  return worldQueryTileRestingBodyClearance(context, tile)
}