import type { VoxelBlockId, VoxelCellCoord, VoxelFaceId } from "@modules/voxel"

/** Effective block at a lattice cell (`air` when nothing is stored). */
export type WorldVoxelCellSnapshot = {
  cell: VoxelCellCoord
  blockId: VoxelBlockId
}

/** Neighbour lookup for all six faces; coords come from `voxelCellNeighbor`. */
export type WorldVoxelCellNeighbors = Record<
  VoxelFaceId,
  WorldVoxelCellSnapshot
>

/**
 * Pluggable backing store for world voxels. A future chunk implementation can
 * satisfy this contract without changing `WorldVoxelVolume` consumers.
 */
export type WorldVoxelStorage = {
  readBlock(cell: VoxelCellCoord): VoxelBlockId | undefined
  writeBlock(cell: VoxelCellCoord, blockId: VoxelBlockId): void
  clearBlock(cell: VoxelCellCoord): boolean
}

/** Renderer-independent sparse voxel lattice API. */
export type WorldVoxelVolume = {
  getBlockId(cell: VoxelCellCoord): VoxelBlockId
  placeBlock(cell: VoxelCellCoord, blockId: VoxelBlockId): void
  replaceBlock(cell: VoxelCellCoord, blockId: VoxelBlockId): VoxelBlockId
  removeBlock(cell: VoxelCellCoord): boolean
  isOccupied(cell: VoxelCellCoord): boolean
  getNeighbors(cell: VoxelCellCoord): WorldVoxelCellNeighbors
}
