import type { VoxelMaterialRole } from "@modules/voxel/voxel-material.constants"
import type { VoxelMaterialId } from "@modules/voxel/voxel-material-id.types"

export type VoxelMaterialDefinition = {
  id: VoxelMaterialId
  /** Links surfaces to scene roles; colours live in `surfaceColor`. */
  sceneMaterialRole: VoxelMaterialRole | null
  /** Hex/CSS colour for rendered voxel surfaces (game-owned, not app theme). */
  surfaceColor: string | null
  defaultOpacity: number
}
