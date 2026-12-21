import type { EnvironmentWorldGenerationConfig } from "@modules/environment/environment-world-generation.types"
import { environmentBoundsFromConfig } from "@modules/environment/utils/environment-bounds-from-config"
import type { VoxelTileCoord } from "@modules/voxel"

export function environmentEnumerateTiles(
  config: EnvironmentWorldGenerationConfig
): VoxelTileCoord[] {
  const bounds = environmentBoundsFromConfig(config)
  const tiles: VoxelTileCoord[] = []
  for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX++) {
    for (let tileZ = bounds.minTileZ; tileZ <= bounds.maxTileZ; tileZ++) {
      tiles.push({ tileX, tileZ })
    }
  }
  return tiles
}
