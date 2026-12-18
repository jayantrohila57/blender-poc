import type { VoxelTileCoord } from "@modules/voxel"
import {
  type WorldPlayableTileBounds,
  worldDerivePlayableTileBounds,
} from "@modules/world/utils/world-derive-playable-tile-bounds"

/** Deterministic row-major order (tileX inner, tileZ outer). */
export function worldEnumeratePlayableTiles(
  bounds: WorldPlayableTileBounds = worldDerivePlayableTileBounds()
): VoxelTileCoord[] {
  const tiles: VoxelTileCoord[] = []
  for (let tileZ = bounds.minTileZ; tileZ <= bounds.maxTileZ; tileZ += 1) {
    for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX += 1) {
      tiles.push({ tileX, tileZ })
    }
  }
  return tiles
}
