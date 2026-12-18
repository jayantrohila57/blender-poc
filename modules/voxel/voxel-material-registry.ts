import type { VoxelMaterialDefinition } from "@modules/voxel/voxel-material.types"
import type { VoxelMaterialId } from "@modules/voxel/voxel-material-id.types"

const VOXEL_MATERIAL_LIST = [
  {
    id: "voxel-air",
    sceneMaterialRole: null,
    defaultOpacity: 0,
  },
  {
    id: "voxel-grass",
    sceneMaterialRole: null,
    defaultOpacity: 1,
  },
  {
    id: "voxel-dirt",
    sceneMaterialRole: null,
    defaultOpacity: 1,
  },
  {
    id: "voxel-stone",
    sceneMaterialRole: null,
    defaultOpacity: 1,
  },
  {
    id: "voxel-wood",
    sceneMaterialRole: null,
    defaultOpacity: 1,
  },
  {
    id: "voxel-foliage",
    sceneMaterialRole: null,
    defaultOpacity: 1,
  },
  {
    id: "voxel-water",
    sceneMaterialRole: null,
    defaultOpacity: 0.55,
  },
  {
    id: "voxel-glass",
    sceneMaterialRole: null,
    defaultOpacity: 0.35,
  },
] as const satisfies readonly VoxelMaterialDefinition[]

export const VOXEL_MATERIAL_BY_ID: Readonly<
  Record<VoxelMaterialId, VoxelMaterialDefinition>
> = Object.fromEntries(
  VOXEL_MATERIAL_LIST.map((material) => [material.id, material])
) as Record<VoxelMaterialId, VoxelMaterialDefinition>

export function voxelGetMaterialDefinition(
  materialId: VoxelMaterialId
): VoxelMaterialDefinition {
  return VOXEL_MATERIAL_BY_ID[materialId]
}

export function voxelValidateMaterialRegistry(): void {
  const ids = new Set<VoxelMaterialId>()
  for (const material of VOXEL_MATERIAL_LIST) {
    if (ids.has(material.id)) {
      throw new Error(`Duplicate voxel material id: ${material.id}`)
    }
    ids.add(material.id)
    if (material.defaultOpacity < 0 || material.defaultOpacity > 1) {
      throw new Error(`Material ${material.id} opacity must be in [0, 1].`)
    }
  }
}

voxelValidateMaterialRegistry()
