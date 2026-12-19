import type { VoxelCellCoord } from "@modules/voxel/voxel-cell.types"

export const VOXEL_CHUNK_SIZE = 16

/** World cell → signed chunk indices. Cell -1 belongs to chunk -1, not 0. */
export function voxelChunkCoord(cell: VoxelCellCoord): VoxelCellCoord {
  return {
    cellX: Math.floor(cell.cellX / VOXEL_CHUNK_SIZE),
    cellY: Math.floor(cell.cellY / VOXEL_CHUNK_SIZE),
    cellZ: Math.floor(cell.cellZ / VOXEL_CHUNK_SIZE),
  }
}

/** Stable key for chunk indices, e.g. voxelChunkKey(voxelChunkCoord(cell)). */
export function voxelChunkKey(chunk: VoxelCellCoord): string {
  return `${chunk.cellX},${chunk.cellY},${chunk.cellZ}`
}
