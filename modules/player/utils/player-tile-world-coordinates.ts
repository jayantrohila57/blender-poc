import type {
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import {
  WORLD_GRID_ROLL,
  WORLD_GRID_UNIT,
} from "@modules/world/world-grid.constants"

/** Tile index → 1m cube centred on that cell (grid lines at integer world coords). */
export function playerTileToWorldPosition(
  tile: PlayerTilePosition
): PlayerPosition {
  const tileSize = WORLD_GRID_UNIT.tileSizeMeters

  return {
    x: (tile.tileX + 0.5) * tileSize,
    y: WORLD_GRID_ROLL.cubeCenterHeightMeters,
    z: (tile.tileZ + 0.5) * tileSize,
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

export function playerWorldToTilePosition(
  position: PlayerPosition
): PlayerTilePosition {
  const tileSize = WORLD_GRID_UNIT.tileSizeMeters

  const tileX = Math.floor((position.x + 1e-9) / tileSize)
  const tileZ = Math.floor((position.z + 1e-9) / tileSize)

  return { tileX, tileZ }
}

export function playerLerpWorldPosition(
  from: PlayerPosition,
  to: PlayerPosition,
  progress: number
): PlayerPosition {
  const t = Math.min(1, Math.max(0, progress))

  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    z: from.z + (to.z - from.z) * t,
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
