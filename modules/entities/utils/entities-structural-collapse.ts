import { VOXEL_BLOCK, type VoxelCellCoord } from "@modules/voxel"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

function hasSupportBelow(
  volume: WorldGameSession["volume"],
  cell: VoxelCellCoord
): boolean {
  for (let y = cell.cellY - 1; y >= WORLD_FLOOR_CELL_Y - 4; y--) {
    const below = { ...cell, cellY: y }
    const id = volume.getBlockId(below)
    if (id !== VOXEL_BLOCK.AIR) return true
  }
  return false
}

/** Bounded collapse: deck cells lose support when underlying column breaks. */
export function entitiesApplyStructuralCollapse(
  session: WorldGameSession,
  removed: VoxelCellCoord
): number {
  const { volume } = session
  let collapsed = 0
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      for (let dy = 1; dy <= 4; dy++) {
        const cell = {
          cellX: removed.cellX + dx,
          cellY: removed.cellY + dy,
          cellZ: removed.cellZ + dz,
        }
        const id = volume.getBlockId(cell)
        if (id === VOXEL_BLOCK.AIR) continue
        if (!hasSupportBelow(volume, cell)) {
          volume.removeBlock(cell)
          collapsed++
        }
      }
    }
  }
  return collapsed
}
