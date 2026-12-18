import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldVoxelSnapshot } from "@modules/world/world-voxel.types"

export function worldSnapshotHasVoxelFloor(
  snapshot: WorldVoxelSnapshot
): boolean {
  return snapshot.occupiedCells.some(
    (entry) =>
      entry.cell.cellY === WORLD_FLOOR_CELL_Y && entry.blockId !== "air"
  )
}
