import type { VoxelBlockId, VoxelCellCoord } from "@modules/voxel"
import { worldVoxelEncodeCellKey } from "@modules/world/utils/world-voxel-encode-cell-key"
import type { WorldVoxelSnapshot } from "@modules/world/world-voxel.types"

export function worldBuildSnapshotBlockLookup(
  snapshot: WorldVoxelSnapshot
): ReadonlyMap<string, VoxelBlockId> {
  const lookup = new Map<string, VoxelBlockId>()
  for (const entry of snapshot.occupiedCells) {
    lookup.set(worldVoxelEncodeCellKey(entry.cell), entry.blockId)
  }
  return lookup
}

export function worldSnapshotReadBlockId(
  lookup: ReadonlyMap<string, VoxelBlockId>,
  cell: VoxelCellCoord
): VoxelBlockId {
  return lookup.get(worldVoxelEncodeCellKey(cell)) ?? "air"
}
