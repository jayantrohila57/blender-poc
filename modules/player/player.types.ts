import type { VoxelTileCoord, VoxelWorldPosition } from "@modules/voxel"

export type PlayerMovementState =
  | "idle"
  | "rolling"
  | "falling"
  | "settling"

export type PlayerPosition = VoxelWorldPosition

export type PlayerTilePosition = VoxelTileCoord

export type PlayerOrientationQuaternion = {
  x: number
  y: number
  z: number
  w: number
}
