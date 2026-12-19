import type { VoxelBlockId, VoxelCellCoord } from "@modules/voxel"

/** Snapshot views are detached. Reacquire a live volume view after its revision changes. */
export type WorldVoxelRollValidationContext = {
  readonly revision: number
  getBlockId(cell: VoxelCellCoord): VoxelBlockId
  /** Sorted tops of solid cells, independent of decorative/non-solid voxels. */
  getSolidTops(cellX: number, cellZ: number): readonly number[]
}
