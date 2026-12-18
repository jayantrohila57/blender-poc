import type { VoxelMaterialRole } from "@modules/voxel/voxel-material.constants"
import type { VoxelMaterialId } from "@modules/voxel/voxel-material-id.types"

export type VoxelMaterialDefinition = {
  id: VoxelMaterialId
  /** Optional bridge to scene theme roles (`VOXEL_MATERIAL_ROLE`); null uses bespoke styling later. */
  sceneMaterialRole: VoxelMaterialRole | null
  defaultOpacity: number
}
