import { VOXEL_BLOCK_BY_ID, type VoxelBlockId } from "@modules/voxel"

export function worldAssertVoxelBlockId(
  blockId: string
): asserts blockId is VoxelBlockId {
  if (!(blockId in VOXEL_BLOCK_BY_ID)) {
    throw new Error(`Unknown voxel block id: ${blockId}`)
  }
}
