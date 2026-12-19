import type { VoxelTileCoord } from "@modules/voxel"
import {
  type WorldPlayableTileBounds,
  worldDerivePlayableTileBounds,
  worldTileIsInsidePlayableBounds,
} from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldQuerySpawnSupport } from "@modules/world/utils/world-query-tile-support"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"
import type {
  WorldSpawnRejectReason,
  WorldSpawnTileValidation,
} from "@modules/world/world-spawn.types"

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

  const supportTopYMeters = worldQuerySpawnSupport(context, tile)
  if (supportTopYMeters === null) {
    reasons.push("missing-support")
  }

  return { valid: reasons.length === 0, reasons }
}
