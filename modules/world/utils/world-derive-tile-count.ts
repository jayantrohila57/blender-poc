import { WORLD_LAYOUT } from "@modules/world/world.constants"

export function worldDeriveTileCount(
  widthMeters = WORLD_LAYOUT.widthMeters,
  depthMeters = WORLD_LAYOUT.depthMeters,
  tileSizeMeters = WORLD_LAYOUT.tileSizeMeters
): number {
  if (tileSizeMeters <= 0) {
    return 0
  }

  const tilesAlongWidth = Math.floor(widthMeters / tileSizeMeters)
  const tilesAlongDepth = Math.floor(depthMeters / tileSizeMeters)

  return tilesAlongWidth * tilesAlongDepth
}
