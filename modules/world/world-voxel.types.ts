import type {
  VoxelBlockId,
  VoxelCellCoord,
  VoxelFaceId,
  VoxelTileCoord,
} from "@modules/voxel"
import type { WorldPlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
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

/** Detached view of the loaded cells at a revision. */
export type WorldVoxelSnapshot = {
  revision: number
  occupiedCells: readonly WorldVoxelCellSnapshot[]
}

export type WorldVoxelChangeEvent = {
  revision: number
}

export type WorldVoxelChangeListener = (event: WorldVoxelChangeEvent) => void

export type WorldVoxelChunk = Readonly<{
  key: string
  revision: number
  count: number
  loaded: boolean
  origin: VoxelCellCoord
}>

export type WorldVoxelCellVisitor = (
  cell: VoxelCellCoord,
  blockId: VoxelBlockId
) => void

/** Pluggable persistence backend. Once attached, mutate through the volume. */
export type WorldVoxelStorage = {
  readBlock(cell: VoxelCellCoord): VoxelBlockId | undefined
  writeBlock(cell: VoxelCellCoord, blockId: VoxelBlockId): void
  clearBlock(cell: VoxelCellCoord): boolean
  forEachOccupiedCell(visitor: WorldVoxelCellVisitor): void
}

/** Renderer-independent sparse voxel lattice API with revisioned change tracking. */
export type WorldVoxelVolume = {
  /** Unloaded chunks are air to gameplay and rendering. */
  getBlockId(cell: VoxelCellCoord): VoxelBlockId
  getSolidTops(cellX: number, cellZ: number): readonly number[]
  firstSolidTile(bounds: WorldPlayableTileBounds): VoxelTileCoord | null
  getChunks(): readonly WorldVoxelChunk[]
  setChunkLoaded(key: string, loaded: boolean): void
  forEachChunkCell(key: string, visitor: WorldVoxelCellVisitor): void
  /** Coalesce synchronous writes into one notification. Does not roll back. */
  batch(fn: () => void): void
  placeBlock(cell: VoxelCellCoord, blockId: VoxelBlockId): void
  replaceBlock(cell: VoxelCellCoord, blockId: VoxelBlockId): VoxelBlockId
  removeBlock(cell: VoxelCellCoord): boolean
  isOccupied(cell: VoxelCellCoord): boolean
  getNeighbors(cell: VoxelCellCoord): WorldVoxelCellNeighbors
  /** Persistence and inspector totals include unloaded chunks. */
  forEachOccupiedCell(visitor: WorldVoxelCellVisitor): void
  getStoredBlockCounts(): ReadonlyMap<VoxelBlockId, number>
  getRevision(): number
  createSnapshot(): WorldVoxelSnapshot
  subscribe(listener: WorldVoxelChangeListener): () => void
}

export type WorldGameSession = {
  readonly volume: WorldVoxelVolume
  readonly bounds: WorldPlayableTileBounds
  getRevision(): number
  getSessionGeneration(): number
  getSpawnState(): WorldSessionSpawnState
  createSnapshot(): WorldVoxelSnapshot
}
