import { VOXEL_BLOCK_BY_ID, type VoxelBlockId } from "@modules/voxel"

export function worldAssertVoxelBlockId(
  blockId: string
): asserts blockId is VoxelBlockId {
  if (
    typeof blockId !== "string" ||
    !Object.hasOwn(VOXEL_BLOCK_BY_ID, blockId)
  ) {
    throw new Error(`Unknown voxel block id: ${blockId}`)
  }
}
