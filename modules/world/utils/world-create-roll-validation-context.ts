import {
  worldBuildSnapshotBlockLookup,
  worldSnapshotReadBlockId,
} from "@modules/world/utils/world-voxel-snapshot-read-block"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"
import type { WorldVoxelSnapshot } from "@modules/world/world-voxel.types"

export function worldCreateRollValidationContext(
  snapshot: WorldVoxelSnapshot
): WorldVoxelRollValidationContext {
  const lookup = worldBuildSnapshotBlockLookup(snapshot)

  return {
    revision: snapshot.revision,
    getBlockId(cell) {
      return worldSnapshotReadBlockId(lookup, cell)
    },
  }
}
