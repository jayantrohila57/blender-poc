import type { VoxelBlockId, VoxelCellCoord, VoxelFaceId } from "@modules/voxel"
import type { WorldSessionSpawnState } from "@modules/world/world-spawn.types"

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

/** Immutable occupied-cell view at a revision. */
export type WorldVoxelSnapshot = {
  revision: number
  occupiedCells: readonly WorldVoxelCellSnapshot[]
}

export type WorldVoxelChangeEvent = {
  revision: number
}

export type WorldVoxelChangeListener = (event: WorldVoxelChangeEvent) => void

/**
 * Pluggable backing store for world voxels. A future chunk implementation can
 * satisfy this contract without changing `WorldVoxelVolume` consumers.
 */
export type WorldVoxelStorage = {
  readBlock(cell: VoxelCellCoord): VoxelBlockId | undefined
  writeBlock(cell: VoxelCellCoord, blockId: VoxelBlockId): void
  clearBlock(cell: VoxelCellCoord): boolean
  forEachOccupiedCell(
    visitor: (cell: VoxelCellCoord, blockId: VoxelBlockId) => void
  ): void
}

/** Renderer-independent sparse voxel lattice API with revisioned change tracking. */
export type WorldVoxelVolume = {
  getBlockId(cell: VoxelCellCoord): VoxelBlockId
  placeBlock(cell: VoxelCellCoord, blockId: VoxelBlockId): void
  replaceBlock(cell: VoxelCellCoord, blockId: VoxelBlockId): VoxelBlockId
  removeBlock(cell: VoxelCellCoord): boolean
  isOccupied(cell: VoxelCellCoord): boolean
  getNeighbors(cell: VoxelCellCoord): WorldVoxelCellNeighbors
  forEachOccupiedCell(
    visitor: (cell: VoxelCellCoord, blockId: VoxelBlockId) => void
  ): void
  getRevision(): number
  createSnapshot(): WorldVoxelSnapshot
  subscribe(listener: WorldVoxelChangeListener): () => void
}

export type WorldGameSession = {
  readonly volume: WorldVoxelVolume
  getRevision(): number
  getSessionGeneration(): number
  getSpawnState(): WorldSessionSpawnState
  createSnapshot(): WorldVoxelSnapshot
}
