import {
  voxelCellTopSurfaceYMeters,
  voxelGetBlockDefinition,
} from "@modules/voxel"
import {
  worldBuildSnapshotBlockLookup,
  worldSnapshotReadBlockId,
} from "@modules/world/utils/world-voxel-snapshot-read-block"
import type { WorldVoxelRollValidationContext } from "@modules/world/world-roll-validation.types"
import type {
  WorldVoxelSnapshot,
  WorldVoxelVolume,
} from "@modules/world/world-voxel.types"

export function worldCreateRollValidationContext(
  snapshot: WorldVoxelSnapshot | WorldVoxelVolume
): WorldVoxelRollValidationContext {
  if ("getSolidTops" in snapshot) {
    return {
      revision: snapshot.getRevision(),
      getBlockId: snapshot.getBlockId,
      getSolidTops: snapshot.getSolidTops,
    }
  }
  const lookup = worldBuildSnapshotBlockLookup(snapshot)
  const columns = new Map<number, Map<number, number[]>>()
  const empty: readonly number[] = []
  for (const { cell, blockId } of snapshot.occupiedCells) {
    if (!voxelGetBlockDefinition(blockId).physical.collision) continue
    let row = columns.get(cell.cellX)
    if (!row) {
      row = new Map()
      columns.set(cell.cellX, row)
    }
    const heights = row.get(cell.cellZ) ?? []
    heights.push(voxelCellTopSurfaceYMeters(cell))
    row.set(cell.cellZ, heights)
  }
  for (const row of columns.values()) {
    for (const heights of row.values()) heights.sort((a, b) => a - b)
  }

  return {
    revision: snapshot.revision,
    getSolidTops(x, z) {
      return columns.get(x)?.get(z) ?? empty
    },
    getBlockId(cell) {
      return worldSnapshotReadBlockId(lookup, cell)
    },
  }
}
