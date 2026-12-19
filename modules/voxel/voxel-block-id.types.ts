import type { VOXEL_BLOCK } from "@modules/voxel/voxel-block.constants"

/** Stable block type identifiers for the voxel lattice. */
export type VoxelBlockId = (typeof VOXEL_BLOCK)[keyof typeof VOXEL_BLOCK]
