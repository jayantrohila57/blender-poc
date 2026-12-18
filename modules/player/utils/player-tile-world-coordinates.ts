import type { PlayerTilePosition } from "@modules/player/player.types"
import {
  voxelAddTileDelta,
  voxelLerpWorldBetweenTiles,
  voxelLerpWorldPosition,
  voxelTileToWorldPosition,
  voxelWorldToTilePosition,
} from "@modules/voxel"

/** @deprecated Import from `@modules/voxel` — player aliases for tile math. */
export const playerTileToWorldPosition = voxelTileToWorldPosition

/** @deprecated Import from `@modules/voxel` */
export const playerWorldToTilePosition = voxelWorldToTilePosition

/** @deprecated Import from `@modules/voxel` */
export const playerLerpWorldBetweenTiles = voxelLerpWorldBetweenTiles

/** @deprecated Import from `@modules/voxel` */
export const playerLerpWorldPosition = voxelLerpWorldPosition

/** @deprecated Import from `@modules/voxel` */
export function playerAddTileDelta(
  tile: PlayerTilePosition,
  delta: PlayerTilePosition
): PlayerTilePosition {
  return voxelAddTileDelta(tile, delta)
}
