import type { EnvironmentWorldGenerationConfig } from "@modules/environment/environment-world-generation.types"
import type { WorldPlayableTileBounds } from "@modules/world"

export function environmentBoundsFromConfig(
  config: EnvironmentWorldGenerationConfig
): WorldPlayableTileBounds {
  const halfW = Math.floor(config.widthTiles / 2)
  const halfD = Math.floor(config.depthTiles / 2)
  return {
    minTileX: -halfW,
    maxTileX: -halfW + config.widthTiles - 1,
    minTileZ: -halfD,
    maxTileZ: -halfD + config.depthTiles - 1,
  }
}
