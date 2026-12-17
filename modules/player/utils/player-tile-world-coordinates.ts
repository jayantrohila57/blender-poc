import type {
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import {
  WORLD_GRID_ROLL,
  WORLD_GRID_UNIT,
} from "@modules/world/world-grid.constants"

export function playerTileToWorldPosition(
  tile: PlayerTilePosition
): PlayerPosition {
  const tileSize = WORLD_GRID_UNIT.tileSizeMeters

  return {
    x: tile.tileX * tileSize,
    y: WORLD_GRID_ROLL.cubeCenterHeightMeters,
    z: tile.tileZ * tileSize,
  }
}

export function playerLerpWorldBetweenTiles(
  fromTile: PlayerTilePosition,
  toTile: PlayerTilePosition,
  progress: number
): PlayerPosition {
  const fromWorld = playerTileToWorldPosition(fromTile)
  const toWorld = playerTileToWorldPosition(toTile)
  const t = Math.min(1, Math.max(0, progress))

  return {
    x: fromWorld.x + (toWorld.x - fromWorld.x) * t,
    y: fromWorld.y,
    z: fromWorld.z + (toWorld.z - fromWorld.z) * t,
  }
}

export function playerAddTileDelta(
  tile: PlayerTilePosition,
  delta: PlayerTilePosition
): PlayerTilePosition {
  return {
    tileX: tile.tileX + delta.tileX,
    tileZ: tile.tileZ + delta.tileZ,
  }
}
