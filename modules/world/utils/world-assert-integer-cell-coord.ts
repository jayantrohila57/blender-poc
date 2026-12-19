import type { VoxelCellCoord } from "@modules/voxel"

export function worldAssertIntegerCellCoord(cell: VoxelCellCoord): void {
  if (!Number.isSafeInteger(cell.cellX)) {
    throw new Error(`cellX must be an integer, got ${cell.cellX}`)
  }
  if (!Number.isSafeInteger(cell.cellY)) {
    throw new Error(`cellY must be an integer, got ${cell.cellY}`)
  }
  if (!Number.isSafeInteger(cell.cellZ)) {
    throw new Error(`cellZ must be an integer, got ${cell.cellZ}`)
  }
}
