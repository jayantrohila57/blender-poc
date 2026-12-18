import type { VoxelCellCoord } from "@modules/voxel"

/** Stable map key for integer cell coordinates (supports negatives). */
export function worldVoxelEncodeCellKey(cell: VoxelCellCoord): string {
  return `${cell.cellX},${cell.cellY},${cell.cellZ}`
}
