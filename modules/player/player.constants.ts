import type {
  PlayerPosition,
  PlayerTilePosition,
} from "@modules/player/player.types"
import {
  VOXEL_CUBE_BODY,
  VOXEL_UNIT,
  voxelTileToWorldPosition,
} from "@modules/voxel"

export const PLAYER_WORLD = {
  sizeMeters: VOXEL_UNIT.cubeFootprintMeters,
  rollDistanceMeters: VOXEL_CUBE_BODY.rollDistanceMeters,
  cubeHalfExtentMeters: VOXEL_CUBE_BODY.cubeHalfExtentMeters,
  initialTile: { tileX: 0, tileZ: 0 } satisfies PlayerTilePosition,
  /** Derived from initial tile — do not diverge from grid math. */
  initialPosition: voxelTileToWorldPosition({
    tileX: 0,
    tileZ: 0,
  }) satisfies PlayerPosition,
  idleSpeedThresholdMetersPerSecond: 0.01,
  /** Reduced temporarily while stabilizing roll/physics handoff (was 6). */
  moveSpeedMetersPerSecond: 3,
} as const
