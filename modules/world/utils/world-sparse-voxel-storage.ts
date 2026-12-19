import {
  VOXEL_CHUNK_SIZE as edge,
  VOXEL_BLOCK,
  VOXEL_BLOCK_IDS,
  VOXEL_FACE_BY_ID,
  VOXEL_FACE_IDS,
  type VoxelBlockId,
  type VoxelCellCoord,
  voxelCellNeighbor,
  voxelChunkCoord,
  voxelChunkKey,
  voxelGetBlockDefinition,
} from "@modules/voxel"
import { worldAssertIntegerCellCoord } from "@modules/world/utils/world-assert-integer-cell-coord"
import { worldAssertVoxelBlockId } from "@modules/world/utils/world-assert-voxel-block-id"
import { WorldSolidColumns } from "@modules/world/utils/world-solid-columns"
import type {
  WorldVoxelCellVisitor,
  WorldVoxelChunk,
  WorldVoxelStorage,
} from "@modules/world/world-voxel.types"

const layer = edge * edge
const coordinateByAxis = { x: "cellX", y: "cellY", z: "cellZ" } as const
const seams = VOXEL_FACE_IDS.map((face) => {
  const { axis, sign } = VOXEL_FACE_BY_ID[face]
  return {
    face,
    coordinate: coordinateByAxis[axis],
    boundary: sign < 0 ? 0 : edge - 1,
  }
})
const palette: VoxelBlockId[] = [
  VOXEL_BLOCK.AIR,
  ...VOXEL_BLOCK_IDS.filter((id) => id !== VOXEL_BLOCK.AIR),
]
const codes = new Map(palette.map((id, i) => [id, i]))
if (palette.length > 256)
  throw new Error("Chunk block palette exceeds one byte")

type Chunk = {
  key: string
  coord: VoxelCellCoord
  origin: VoxelCellCoord
  revision: number
  count: number
  loaded: boolean
  blocks: Uint8Array
  solids: Uint16Array
  solidCount: number
}

function createChunk(key: string, coord: VoxelCellCoord): Chunk {
  return {
    key,
    coord,
    origin: Object.freeze({
      cellX: coord.cellX * edge,
      cellY: coord.cellY * edge,
      cellZ: coord.cellZ * edge,
    }),
    revision: 0,
    count: 0,
    loaded: true,
    blocks: new Uint8Array(edge * layer),
    solids: new Uint16Array(layer),
    solidCount: 0,
  }
}

function offset(chunk: Chunk, cell: VoxelCellCoord): number {
  return (
    (cell.cellY - chunk.origin.cellY) * layer +
    (cell.cellZ - chunk.origin.cellZ) * edge +
    (cell.cellX - chunk.origin.cellX)
  )
}

function read(chunk: Chunk, cell: VoxelCellCoord): VoxelBlockId | undefined {
  const code = chunk.blocks[offset(chunk, cell)]
  return code ? palette[code] : undefined
}

function visit(chunk: Chunk, visitor: WorldVoxelCellVisitor): void {
  const { blocks, origin } = chunk
  for (let i = 0; i < blocks.length; i++) {
    const code = blocks[i]
    if (!code) continue
    const id = palette[code]
    if (id)
      visitor(
        {
          cellX: origin.cellX + (i % edge),
          cellY: origin.cellY + Math.floor(i / layer),
          cellZ: origin.cellZ + Math.floor((i % layer) / edge),
        },
        id
      )
  }
}

/** Only occupied chunks allocate storage; zero denotes air in every palette. */
export class WorldChunkStorage implements WorldVoxelStorage {
  private readonly chunks = new Map<string, Chunk>()
  private readonly counts = new Map<VoxelBlockId, number>()
  private metadata: readonly WorldVoxelChunk[] | null = null
  private revision = 0
  readonly columns = new WorldSolidColumns()

  getChunks(): readonly WorldVoxelChunk[] {
    this.metadata ??= Array.from(
      this.chunks.values(),
      ({ key, origin, revision, count, loaded }) => ({
        key,
        origin,
        revision,
        count,
        loaded,
      })
    )
    return this.metadata
  }

  getStoredBlockCounts(): ReadonlyMap<VoxelBlockId, number> {
    return new Map(this.counts)
  }

  private dirty(chunk: Chunk, cell?: VoxelCellCoord): void {
    this.metadata = null
    // Monotonic across deletion/recreation, even inside a single volume batch.
    chunk.revision = ++this.revision
    for (const { face, coordinate, boundary } of seams) {
      if (cell && cell[coordinate] - chunk.origin[coordinate] !== boundary)
        continue
      const neighbor = this.chunks.get(
        voxelChunkKey(voxelCellNeighbor(chunk.coord, face))
      )
      if (neighbor) neighbor.revision = this.revision
    }
  }

  setChunkLoaded(key: string, loaded: boolean): boolean {
    const chunk = this.chunks.get(key)
    if (!chunk || chunk.loaded === loaded) return false
    chunk.loaded = loaded
    this.columns.setLoaded(chunk.coord, chunk, loaded)
    this.dirty(chunk)
    return true
  }

  readLoadedBlock(cell: VoxelCellCoord): VoxelBlockId | undefined {
    const chunk = this.chunks.get(voxelChunkKey(voxelChunkCoord(cell)))
    return chunk?.loaded ? read(chunk, cell) : undefined
  }

  readBlock(cell: VoxelCellCoord): VoxelBlockId | undefined {
    const chunk = this.chunks.get(voxelChunkKey(voxelChunkCoord(cell)))
    return chunk && read(chunk, cell)
  }

  private updateCount(chunk: Chunk, id: VoxelBlockId, delta: number): void {
    if (id === VOXEL_BLOCK.AIR) return
    chunk.count += delta
    const count = (this.counts.get(id) ?? 0) + delta
    if (count) this.counts.set(id, count)
    else this.counts.delete(id)
  }

  private updateColumn(chunk: Chunk, index: number, id: VoxelBlockId): void {
    const column = index % layer
    const bit = 1 << Math.floor(index / layer)
    const old = chunk.solids[column] ?? 0
    const next = voxelGetBlockDefinition(id).physical.collision
      ? old | bit
      : old & ~bit
    if (old === next) return
    chunk.solids[column] = next
    chunk.solidCount += next & bit ? 1 : -1
    if (chunk.loaded) this.columns.invalidate(chunk.coord, column)
  }

  replaceBlock(cell: VoxelCellCoord, id: VoxelBlockId): VoxelBlockId {
    worldAssertIntegerCellCoord(cell)
    worldAssertVoxelBlockId(id)
    const coord = voxelChunkCoord(cell)
    const key = voxelChunkKey(coord)
    let chunk = this.chunks.get(key)
    const previous = (chunk && read(chunk, cell)) ?? VOXEL_BLOCK.AIR
    if (previous === id) return previous
    if (!chunk) {
      chunk = createChunk(key, coord)
      this.chunks.set(key, chunk)
      this.columns.setLoaded(coord, chunk, true)
    }
    const index = offset(chunk, cell)
    chunk.blocks[index] = codes.get(id) ?? 0
    this.updateCount(chunk, previous, -1)
    this.updateCount(chunk, id, 1)
    this.updateColumn(chunk, index, id)
    this.dirty(chunk, cell)
    if (chunk.count === 0) {
      this.chunks.delete(key)
      if (chunk.loaded) this.columns.setLoaded(coord, chunk, false)
    }
    return previous
  }

  writeBlock(cell: VoxelCellCoord, id: VoxelBlockId): void {
    this.replaceBlock(cell, id)
  }

  clearBlock(cell: VoxelCellCoord): boolean {
    return this.replaceBlock(cell, VOXEL_BLOCK.AIR) !== VOXEL_BLOCK.AIR
  }

  forEachChunkCell(key: string, visitor: WorldVoxelCellVisitor): void {
    const chunk = this.chunks.get(key)
    if (chunk?.loaded) visit(chunk, visitor)
  }

  forEachOccupiedCell(visitor: WorldVoxelCellVisitor): void {
    for (const chunk of this.chunks.values()) visit(chunk, visitor)
  }
}

export function createWorldSparseVoxelStorage(): WorldVoxelStorage {
  return new WorldChunkStorage()
}
