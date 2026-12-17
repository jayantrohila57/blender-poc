import type { PlayerTilePosition } from "@modules/player/player.types"
import { WORLD_LAYOUT } from "@modules/world/world.constants"
import { WORLD_GRID_UNIT } from "@modules/world/world-grid.constants"

export type WorldPlayableTileBounds = {
  minTileX: number
  maxTileX: number
  minTileZ: number
  maxTileZ: number
}

/** Tile indices where the cube center may rest (cube fully inside world width/depth). */
export function worldDerivePlayableTileBounds(
  widthMeters = WORLD_LAYOUT.widthMeters,
  depthMeters = WORLD_LAYOUT.depthMeters,
  cubeFootprintMeters = WORLD_GRID_UNIT.cubeFootprintMeters,
  tileSizeMeters = WORLD_LAYOUT.tileSizeMeters
): WorldPlayableTileBounds {
  const halfWidth = widthMeters / 2
  const halfDepth = depthMeters / 2
  const cubeHalf = cubeFootprintMeters / 2
  const minCenterX = -halfWidth + cubeHalf
  const maxCenterX = halfWidth - cubeHalf
  const minCenterZ = -halfDepth + cubeHalf
  const maxCenterZ = halfDepth - cubeHalf

  const minTileX = Math.ceil(minCenterX / tileSizeMeters - 0.5 - 1e-9)
  const maxTileX = Math.floor(maxCenterX / tileSizeMeters - 0.5 + 1e-9)
  const minTileZ = Math.ceil(minCenterZ / tileSizeMeters - 0.5 - 1e-9)
  const maxTileZ = Math.floor(maxCenterZ / tileSizeMeters - 0.5 + 1e-9)

  return { minTileX, maxTileX, minTileZ, maxTileZ }
}

export function worldTileIsInsidePlayableBounds(
  tile: PlayerTilePosition,
  bounds: WorldPlayableTileBounds = worldDerivePlayableTileBounds()
): boolean {
  return (
    tile.tileX >= bounds.minTileX &&
    tile.tileX <= bounds.maxTileX &&
    tile.tileZ >= bounds.minTileZ &&
    tile.tileZ <= bounds.maxTileZ
  )
}

export function worldCanApplyTileDelta(
  tile: PlayerTilePosition,
  delta: PlayerTilePosition,
  bounds: WorldPlayableTileBounds = worldDerivePlayableTileBounds()
): boolean {
  const nextTile: PlayerTilePosition = {
    tileX: tile.tileX + delta.tileX,
    tileZ: tile.tileZ + delta.tileZ,
  }

  return worldTileIsInsidePlayableBounds(nextTile, bounds)
}
