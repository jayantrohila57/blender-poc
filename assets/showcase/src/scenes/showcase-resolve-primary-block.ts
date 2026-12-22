import {
  VOXEL_BLOCK,
  VOXEL_BLOCK_BY_ID,
  VOXEL_BLOCK_IDS,
  type VoxelBlockId,
  type VoxelMaterialId,
} from "@modules/voxel"
import type { ShowcaseAssetTarget } from "../contracts/showcase.types"

const materialToBlock = new Map<VoxelMaterialId, VoxelBlockId>()

for (const blockId of VOXEL_BLOCK_IDS) {
  if (blockId === VOXEL_BLOCK.AIR) continue
  const materialId = VOXEL_BLOCK_BY_ID[blockId].visual.materialId
  if (materialId === "voxel-air") continue
  const existing = materialToBlock.get(materialId)
  if (!existing) {
    materialToBlock.set(materialId, blockId)
    continue
  }
  const current = VOXEL_BLOCK_BY_ID[blockId]
  const previous = VOXEL_BLOCK_BY_ID[existing]
  if (previous.physical.solid && !current.physical.solid) continue
  if (!previous.physical.solid && current.physical.solid) {
    materialToBlock.set(materialId, blockId)
  }
}

export function showcaseResolvePrimaryBlock(
  target: ShowcaseAssetTarget
): VoxelBlockId {
  if (target.kind === "block") return target.blockId
  const resolved = materialToBlock.get(target.materialId)
  if (!resolved) {
    throw new Error(`No block registered for material ${target.materialId}`)
  }
  return resolved
}

export function showcaseResolveMaterialId(
  target: ShowcaseAssetTarget
): VoxelMaterialId {
  if (target.kind === "material") return target.materialId
  return VOXEL_BLOCK_BY_ID[target.blockId].visual.materialId
}
