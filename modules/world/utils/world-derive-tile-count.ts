import { WORLD_LAYOUT } from "@modules/world/world.constants"

export function worldDeriveTileCount(
  widthMeters: number = WORLD_LAYOUT.widthMeters,
  depthMeters: number = WORLD_LAYOUT.depthMeters,
  tileSizeMeters = WORLD_LAYOUT.tileSizeMeters
): number {
  if (tileSizeMeters <= 0) {
    return 0
  }

  const tilesAlongWidth = Math.floor(widthMeters / tileSizeMeters)
  const tilesAlongDepth = Math.floor(depthMeters / tileSizeMeters)

  return tilesAlongWidth * tilesAlongDepth
}
