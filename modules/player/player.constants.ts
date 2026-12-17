import type {
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import { playerTileToWorldPosition } from "@modules/player/utils/player-tile-world-coordinates"
import {
  WORLD_GRID_ROLL,
  WORLD_GRID_UNIT,
} from "@modules/world/world-grid.constants"

export const PLAYER_WORLD = {
  sizeMeters: WORLD_GRID_UNIT.cubeFootprintMeters,
  rollDistanceMeters: WORLD_GRID_ROLL.distanceMeters,
  cubeHalfExtentMeters: WORLD_GRID_ROLL.cubeHalfExtentMeters,
  initialTile: { tileX: 0, tileZ: 0 } satisfies PlayerTilePosition,
  /** Derived from initial tile — do not diverge from grid math. */
  initialPosition: playerTileToWorldPosition({
    tileX: 0,
    tileZ: 0,
  }) satisfies PlayerPosition,
  idleSpeedThresholdMetersPerSecond: 0.01,
  moveSpeedMetersPerSecond: 6,
} as const
