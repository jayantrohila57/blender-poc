import type { VoxelBlockId } from "@modules/voxel"
import type { VoxelMaterialId } from "@modules/voxel/voxel-material-id.types"
import {
  voxelGetBlockDefinition,
  voxelResolveBlockOpacity,
} from "@modules/voxel/voxel-block-registry"
import { voxelResolveMaterialSurfaceColor } from "@modules/voxel/utils/voxel-resolve-material-surface-color"

export type WorldBlockInstanceAppearance = {
  materialId: VoxelMaterialId
  color: string
  opacity: number
  batchKey: string
}

export function worldResolveBlockInstanceAppearance(
  blockId: VoxelBlockId
): WorldBlockInstanceAppearance {
  const block = voxelGetBlockDefinition(blockId)
  const materialId = block.visual.materialId
  const color = voxelResolveMaterialSurfaceColor(materialId)
  if (color === null) {
    throw new Error(
      `Block "${blockId}" material "${materialId}" has no surface color`
    )
  }

  const opacity = voxelResolveBlockOpacity(blockId)
  return {
    materialId,
    color,
    opacity,
    batchKey: `${materialId}:${opacity}`,
  }
}