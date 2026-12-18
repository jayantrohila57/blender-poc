import type { VoxelCellCoord } from "@modules/voxel/voxel-cell.types"
import type { VoxelFaceId } from "@modules/voxel/voxel-face.types"
import { VOXEL_FACE_BY_ID } from "@modules/voxel/voxel-face-registry"

export function voxelCellNeighbor(
  cell: VoxelCellCoord,
  faceId: VoxelFaceId
): VoxelCellCoord {
  const { neighborDelta } = VOXEL_FACE_BY_ID[faceId]

  return {
    cellX: cell.cellX + neighborDelta.cellX,
    cellY: cell.cellY + neighborDelta.cellY,
    cellZ: cell.cellZ + neighborDelta.cellZ,
  }
}
