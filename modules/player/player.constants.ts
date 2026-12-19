import type {
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import {
  VOXEL_CUBE_BODY,
  VOXEL_UNIT,
  voxelTileToWorldPosition,
} from "@modules/voxel"
import { WORLD_DEFAULT_SPAWN_TILE } from "@modules/world"

export const PLAYER_WORLD = {
  sizeMeters: VOXEL_UNIT.cubeFootprintMeters,
  rollDistanceMeters: VOXEL_CUBE_BODY.rollDistanceMeters,
  cubeHalfExtentMeters: VOXEL_CUBE_BODY.cubeHalfExtentMeters,
  initialTile: WORLD_DEFAULT_SPAWN_TILE satisfies PlayerTilePosition,
  /** Nominal centre before world session spawn resolution. */
  initialPosition: voxelTileToWorldPosition(
    WORLD_DEFAULT_SPAWN_TILE
  ) satisfies PlayerPosition,
} as const

/** Passive ice rolls after a slippery landing, without extra tuning. */
export const PLAYER_ICE_COAST_TILES = 2
