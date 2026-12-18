import type {
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import { playerTileToWorldPosition } from "@modules/player/utils/player-tile-world-coordinates"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import {
  worldAcquireRollValidationContext,
  worldPeekGameSession,
  worldQueryTileSupportTopYMeters,
} from "@modules/world"

/** Cube centre on a tile, with Y from voxel support when a session is active. */
export function playerRestingWorldPositionForTile(
  tile: PlayerTilePosition
): PlayerPosition {
  const nominal = playerTileToWorldPosition(tile)
  const session = worldPeekGameSession()
  if (!session) {
    return nominal
  }

  const supportTopYMeters = worldQueryTileSupportTopYMeters(
    worldAcquireRollValidationContext(session),
    tile
  )
  if (supportTopYMeters === null) {
    return nominal
  }

  return {
    x: nominal.x,
    y: supportTopYMeters + VOXEL_CUBE_BODY.cubeHalfExtentMeters,
    z: nominal.z,
  }
}