import { VOXEL_MATERIAL_ROLE } from "@modules/voxel/voxel-material.constants"
import type { VoxelMaterialDefinition } from "@modules/voxel/voxel-material.types"
import type { VoxelMaterialId } from "@modules/voxel/voxel-material-id.types"

const VOXEL_MATERIAL_LIST = [
  {
    id: "voxel-air",
    sceneMaterialRole: null,
    surfaceColor: null,
    defaultOpacity: 0,
  },
  {
    id: "voxel-grass",
    sceneMaterialRole: null,
    surfaceColor: "#6d7f5a",
    defaultOpacity: 1,
  },
  {
    id: "voxel-dirt",
    sceneMaterialRole: null,
    surfaceColor: "#7a6648",
    defaultOpacity: 1,
  },
  {
    id: "voxel-ground-fill",
    sceneMaterialRole: VOXEL_MATERIAL_ROLE.groundFill,
    surfaceColor: "#27272a",
    defaultOpacity: 1,
  },
  {
    id: "voxel-stone",
    sceneMaterialRole: null,
    surfaceColor: "#8a8f98",
    defaultOpacity: 1,
  },
  {
    id: "voxel-wood",
    sceneMaterialRole: null,
    surfaceColor: "#9a6b42",
    defaultOpacity: 1,
  },
  {
    id: "voxel-foliage",
    sceneMaterialRole: null,
    surfaceColor: "#4f7a45",
    defaultOpacity: 1,
  },
  {
    id: "voxel-water",
    sceneMaterialRole: null,
    surfaceColor: "#3d7ea8",
    defaultOpacity: 0.55,
  },
  {
    id: "voxel-glass",
    sceneMaterialRole: null,
    surfaceColor: "#b8d4e8",
    defaultOpacity: 0.35,
  },
  {
    id: "voxel-player-cube",
    sceneMaterialRole: VOXEL_MATERIAL_ROLE.playerCube,
    surfaceColor: "#ffffff",
    defaultOpacity: 1,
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

export function voxelValidateMaterialRegistry(
  materials: readonly VoxelMaterialDefinition[] = VOXEL_MATERIAL_LIST
): void {
  const ids = new Set<VoxelMaterialId>()
  for (const material of materials) {
    const { id, defaultOpacity, sceneMaterialRole, surfaceColor } = material
    if (ids.has(id)) {
      throw new Error(`Duplicate voxel material id: ${id}`)
    }
    ids.add(id)
    if (defaultOpacity < 0 || defaultOpacity > 1) {
      throw new Error(`Material ${id} opacity must be in [0, 1].`)
    }
    if (sceneMaterialRole !== null && surfaceColor === null) {
      throw new Error(`Material ${id} with a scene role requires surfaceColor.`)
    }
  }
}

voxelValidateMaterialRegistry()
