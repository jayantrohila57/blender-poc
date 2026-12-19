import { VOXEL_MATERIAL_ROLE } from "@modules/voxel/voxel-material.constants"
import type { VoxelMaterialDefinition } from "@modules/voxel/voxel-material.types"
import type { VoxelMaterialId } from "@modules/voxel/voxel-material-id.types"

function voxelBlockMaterial(
  id: VoxelMaterialId,
  surfaceColor: string,
  defaultOpacity = 1
): VoxelMaterialDefinition {
  return { id, sceneMaterialRole: null, surfaceColor, defaultOpacity }
}

const VOXEL_MATERIAL_LIST = [
  {
    id: "voxel-air",
    sceneMaterialRole: null,
    surfaceColor: null,
    defaultOpacity: 0,
  },
  voxelBlockMaterial("voxel-grass", "#6d7f5a"),
  voxelBlockMaterial("voxel-dirt", "#7a6648"),
  {
    id: "voxel-ground-fill",
    sceneMaterialRole: VOXEL_MATERIAL_ROLE.groundFill,
    surfaceColor: "#27272a",
    defaultOpacity: 1,
  },
  voxelBlockMaterial("voxel-stone", "#8a8f98"),
  voxelBlockMaterial("voxel-wood", "#9a6b42"),
  voxelBlockMaterial("voxel-foliage", "#4f7a45"),
  voxelBlockMaterial("voxel-water", "#3d7ea8", 0.55),
  voxelBlockMaterial("voxel-glass", "#b8d4e8", 0.35),
  voxelBlockMaterial("voxel-sand", "#dcc28c"),
  voxelBlockMaterial("voxel-ice", "#a1e2ed", 0.85),
  voxelBlockMaterial("voxel-mud", "#574238"),
  voxelBlockMaterial("voxel-hazard", "#d64e43"),
  voxelBlockMaterial("voxel-bedrock", "#383c49"),
  voxelBlockMaterial("voxel-crate", "#c58c4f"),
  voxelBlockMaterial("voxel-switch", "#c58bdb"),
  voxelBlockMaterial("voxel-door", "#665588"),
  voxelBlockMaterial("voxel-plate", "#9283b6"),
  voxelBlockMaterial("voxel-collectible", "#f4cf55"),
  voxelBlockMaterial("voxel-checkpoint", "#45baaa"),
  voxelBlockMaterial("voxel-destination", "#a0dc68"),
  voxelBlockMaterial("voxel-current", "#248c92", 0.7),
  voxelBlockMaterial("voxel-waterfall", "#75bce4", 0.65),
  voxelBlockMaterial("voxel-platform", "#536e84"),
  voxelBlockMaterial("voxel-torch", "#ff903d"),
  voxelBlockMaterial("voxel-flower", "#e583a0"),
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
