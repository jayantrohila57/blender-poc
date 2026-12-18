import type { VoxelTileCoord } from "@modules/voxel"
import {
  VOXEL_CUBE_BODY,
  voxelGetBlockDefinition,
  voxelTileToWorldPosition,
} from "@modules/voxel"
import {
  type WorldPlayableTileBounds,
  worldDerivePlayableTileBounds,
  worldTileIsInsidePlayableBounds,
} from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldQueryTileSupportTopYMeters } from "@modules/world/utils/world-query-tile-support"
import { worldTileToSpawnBodyCellCoord } from "@modules/world/utils/world-tile-floor-cell"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"
import type {
  WorldSpawnRejectReason,
  WorldSpawnTileValidation,
} from "@modules/world/world-spawn.types"

const HEADROOM_CELL_Y = 1
const RESTING_HEIGHT_TOLERANCE_METERS = 0.06

export function worldValidateSpawnTile(
  context: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord,
  bounds: WorldPlayableTileBounds = worldDerivePlayableTileBounds()
): WorldSpawnTileValidation {
  const reasons: WorldSpawnRejectReason[] = []

  if (!worldTileIsInsidePlayableBounds(tile, bounds)) {
    reasons.push("outside-playable-bounds")
    return { valid: false, reasons }
  }

  const supportTopYMeters = worldQueryTileSupportTopYMeters(context, tile)
  if (supportTopYMeters === null) {
    reasons.push("missing-support")
    return { valid: false, reasons }
  }

  const expectedCenterY =
    supportTopYMeters + VOXEL_CUBE_BODY.cubeHalfExtentMeters
  const nominalCenterY = voxelTileToWorldPosition(tile).y
  if (
    Math.abs(expectedCenterY - nominalCenterY) > RESTING_HEIGHT_TOLERANCE_METERS
  ) {
    reasons.push("uneven-resting-height")
  }

  const body = worldTileToSpawnBodyCellCoord(tile)
  const bodyBlock = context.getBlockId(body)
  if (voxelGetBlockDefinition(bodyBlock).physical.collision) {
    reasons.push("body-blocked")
  }

  const headroomBlock = context.getBlockId({
    cellX: tile.tileX,
    cellY: HEADROOM_CELL_Y,
    cellZ: tile.tileZ,
  })
  if (voxelGetBlockDefinition(headroomBlock).physical.collision) {
    reasons.push("headroom-blocked")
  }

  return { valid: reasons.length === 0, reasons }
}
