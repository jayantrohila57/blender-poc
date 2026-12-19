import {
  VOXEL_CHUNK_SIZE as edge,
  type VoxelCellCoord,
  type VoxelTileCoord,
  voxelCellTopSurfaceYMeters,
  voxelChunkCoord,
  voxelChunkKey,
} from "@modules/voxel"
import type { WorldPlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"

/** One bit per solid local Y. Unloading removes a whole slice, not individual cells. */
type Slice = { origin: VoxelCellCoord; solids: Uint16Array; solidCount: number }
type Stack = {
  slices: Set<Slice>
  tops: Map<number, readonly number[]>
}

const empty: readonly number[] = []

function stackKey(coord: VoxelCellCoord): string {
  return voxelChunkKey({ ...coord, cellY: 0 })
}

function firstTile(
  slice: Slice,
  bounds: WorldPlayableTileBounds
): VoxelTileCoord | null {
  const { cellX, cellZ } = slice.origin
  const minX = Math.max(bounds.minTileX - cellX, 0)
  const maxX = Math.min(bounds.maxTileX - cellX, edge - 1)
  const minZ = Math.max(bounds.minTileZ - cellZ, 0)
  const maxZ = Math.min(bounds.maxTileZ - cellZ, edge - 1)
  for (let z = minZ; z <= maxZ; z++) {
    for (let x = minX; x <= maxX; x++) {
      if (slice.solids[z * edge + x])
        return { tileX: cellX + x, tileZ: cellZ + z }
    }
  }
  return null
}

export class WorldSolidColumns {
  private readonly stacks = new Map<string, Stack>()

  setLoaded(coord: VoxelCellCoord, slice: Slice, loaded: boolean): void {
    const key = stackKey(coord)
    let stack = this.stacks.get(key)
    if (!stack) {
      if (!loaded) return
      stack = { slices: new Set(), tops: new Map() }
      this.stacks.set(key, stack)
    }
    stack.tops.clear()
    if (loaded) stack.slices.add(slice)
    else stack.slices.delete(slice)
    if (stack.slices.size === 0) this.stacks.delete(key)
  }

  invalidate(coord: VoxelCellCoord, column: number): void {
    this.stacks.get(stackKey(coord))?.tops.delete(column)
  }

  getSolidTops(cellX: number, cellZ: number): readonly number[] {
    if (!Number.isSafeInteger(cellX) || !Number.isSafeInteger(cellZ))
      return empty
    const coord = voxelChunkCoord({ cellX, cellY: 0, cellZ })
    const stack = this.stacks.get(stackKey(coord))
    if (!stack) return empty
    const column =
      (cellZ - coord.cellZ * edge) * edge + (cellX - coord.cellX * edge)
    const cached = stack.tops.get(column)
    if (cached) return cached

    const tops: number[] = []
    for (const { origin, solids } of stack.slices) {
      const mask = solids[column] ?? 0
      if (!mask) continue
      for (let y = 0; y < edge; y++) {
        if (mask & (1 << y)) {
          tops.push(
            voxelCellTopSurfaceYMeters({
              cellX,
              cellY: origin.cellY + y,
              cellZ,
            })
          )
        }
      }
    }
    tops.sort((a, b) => a - b)
    stack.tops.set(column, tops)
    return tops
  }

  /** The highest solid always has headroom. Match the original row-major fallback. */
  firstSolidTile(bounds: WorldPlayableTileBounds): VoxelTileCoord | null {
    let first: VoxelTileCoord | null = null
    for (const stack of this.stacks.values()) {
      for (const slice of stack.slices) {
        if (!slice.solidCount) continue
        const tile = firstTile(slice, bounds)
        if (!tile) continue
        if (
          !first ||
          tile.tileZ < first.tileZ ||
          (tile.tileZ === first.tileZ && tile.tileX < first.tileX)
        )
          first = tile
      }
    }
    return first
  }
}
