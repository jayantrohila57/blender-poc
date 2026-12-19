import type { TerrainProfile } from "@modules/terrain/terrain-profile.types"
import type { WorldPlayableTileBounds } from "@modules/world"

export function terrainBoundsFromProfile(
  profile: TerrainProfile
): WorldPlayableTileBounds {
  const halfW = Math.floor(profile.widthTiles / 2)
  const halfD = Math.floor(profile.depthTiles / 2)
  return {
    minTileX: -halfW,
    maxTileX: -halfW + profile.widthTiles - 1,
    minTileZ: -halfD,
    maxTileZ: -halfD + profile.depthTiles - 1,
  }
}
