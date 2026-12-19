import type { VoxelBlockId, VoxelCellCoord } from "@modules/voxel"

/** Immutable world view for roll validation; pinned to a snapshot revision. */
export type WorldVoxelRollValidationContext = {
  readonly revision: number
  getBlockId(cell: VoxelCellCoord): VoxelBlockId
  /** Sorted tops of solid cells, independent of decorative/non-solid voxels. */
  getSolidTops(cellX: number, cellZ: number): readonly number[]
}
