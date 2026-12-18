import type { VoxelWorldPosition } from "@modules/voxel/voxel.types"
import type { VoxelCellCoord } from "@modules/voxel/voxel-cell.types"
import { VOXEL_UNIT } from "@modules/voxel/voxel-unit.constants"

/**
 * Unit cell `[cellX, cellX + 1] × [cellY, cellY + 1] × [cellZ, cellZ + 1]` in metres.
 * Centre is used for mesh/collider anchors.
 */
export function voxelCellToWorldPosition(
  cell: VoxelCellCoord
): VoxelWorldPosition {
  const unit = VOXEL_UNIT.cubeFootprintMeters

  return {
    x: (cell.cellX + 0.5) * unit,
    y: (cell.cellY + 0.5) * unit,
    z: (cell.cellZ + 0.5) * unit,
  }
}

export function voxelWorldToCellCoord(
  position: VoxelWorldPosition
): VoxelCellCoord {
  const unit = VOXEL_UNIT.cubeFootprintMeters

  return {
    cellX: Math.floor((position.x + 1e-9) / unit),
    cellY: Math.floor((position.y + 1e-9) / unit),
    cellZ: Math.floor((position.z + 1e-9) / unit),
  }
}

/** World-space top face Y of a cell (max Y of its axis-aligned footprint). */
export function voxelCellTopSurfaceYMeters(cell: VoxelCellCoord): number {
  return (cell.cellY + 1) * VOXEL_UNIT.cubeFootprintMeters
}

/** World-space bottom face Y of a cell. */
export function voxelCellBottomSurfaceYMeters(cell: VoxelCellCoord): number {
  return cell.cellY * VOXEL_UNIT.cubeFootprintMeters
}
