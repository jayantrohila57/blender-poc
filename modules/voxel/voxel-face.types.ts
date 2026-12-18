import type { VoxelAxis, VoxelAxisSign } from "@modules/voxel/voxel-axis.types"
import type { VoxelCellDelta } from "@modules/voxel/voxel-cell.types"

export type VoxelFaceId =
  | "negativeX"
  | "negativeY"
  | "negativeZ"
  | "positiveX"
  | "positiveY"
  | "positiveZ"

export type VoxelFaceDefinition = {
  id: VoxelFaceId
  axis: VoxelAxis
  sign: VoxelAxisSign
  /** Unit step to the neighbouring cell across this face. */
  neighborDelta: VoxelCellDelta
  oppositeFaceId: VoxelFaceId
}
