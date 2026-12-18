import type { VoxelBlockId, VoxelCellCoord } from "@modules/voxel"

/** Immutable world view for roll validation; pinned to a snapshot revision. */
export type WorldVoxelRollValidationContext = {
  readonly revision: number
  getBlockId(cell: VoxelCellCoord): VoxelBlockId
}
