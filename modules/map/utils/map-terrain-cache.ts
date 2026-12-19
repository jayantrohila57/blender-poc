import type { MapCellSample } from "@modules/map/map.types"
import { mapSampleTile } from "@modules/map/utils/map-sample-tile"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

function cellKey(tileX: number, tileZ: number): string {
  return `${tileX},${tileZ}`
}

export type MapTerrainCache = {
  bindVolume: (volume: WorldVoxelVolume | null, worldRevision: number) => void
  clear: (reason: string) => void
  get: (tileX: number, tileZ: number) => MapCellSample
  warmup: (tiles: readonly { tileX: number; tileZ: number }[]) => void
  getStats: () => Readonly<{ hits: number; misses: number; size: number }>
  resetStats: () => void
}

export function mapCreateTerrainCache(): MapTerrainCache {
  let volume: WorldVoxelVolume | null = null
  let boundRevision = -1
  const cells = new Map<string, MapCellSample>()
  let hits = 0
  let misses = 0
  return {
    bindVolume(nextVolume, worldRevision) {
      if (volume !== nextVolume || boundRevision !== worldRevision) {
        volume = nextVolume
        boundRevision = worldRevision
        cells.clear()
      }
    },
    clear(_reason) {
      cells.clear()
    },
    get(tileX, tileZ) {
      const key = cellKey(tileX, tileZ)
      const hit = cells.get(key)
      if (hit) {
        hits += 1
        return hit
      }
      misses += 1
      if (!volume) {
        const empty: MapCellSample = {
          tileX,
          tileZ,
          kind: "void",
          elevationYMeters: null,
          topBlockId: null,
          surfaceColor: null,
          chunkLoaded: false,
        }
        cells.set(key, empty)
        return empty
      }
      const sample = mapSampleTile(volume, tileX, tileZ)
      cells.set(key, sample)
      return sample
    },
    warmup(tiles) {
      for (const tile of tiles) {
        this.get(tile.tileX, tile.tileZ)
      }
    },
    getStats() {
      return { hits, misses, size: cells.size }
    },
    resetStats() {
      hits = 0
      misses = 0
    },
  }
}
