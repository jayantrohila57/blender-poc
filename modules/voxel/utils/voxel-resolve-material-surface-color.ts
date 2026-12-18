import {
  VOXEL_MATERIAL_ROLE,
  type VoxelMaterialRole,
} from "@modules/voxel/voxel-material.constants"
import type { VoxelMaterialId } from "@modules/voxel/voxel-material-id.types"
import { voxelGetMaterialDefinition } from "@modules/voxel/voxel-material-registry"

const VOXEL_CANONICAL_MATERIAL_BY_ROLE: Record<
  VoxelMaterialRole,
  VoxelMaterialId
> = {
  [VOXEL_MATERIAL_ROLE.groundFill]: "voxel-ground-fill",
  [VOXEL_MATERIAL_ROLE.playerCube]: "voxel-player-cube",
}

export function voxelResolveMaterialSurfaceColor(
  materialId: VoxelMaterialId
): string | null {
  return voxelGetMaterialDefinition(materialId).surfaceColor
}

export function voxelResolveSurfaceColorForRole(
  role: VoxelMaterialRole
): string {
  const materialId = VOXEL_CANONICAL_MATERIAL_BY_ROLE[role]
  const material = voxelGetMaterialDefinition(materialId)
  if (material.surfaceColor === null) {
    throw new Error(
      `No surface color registered for voxel material role: ${role}`
    )
  }
  return material.surfaceColor
}
