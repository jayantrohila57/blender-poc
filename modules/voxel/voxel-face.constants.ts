import type { VoxelTileDelta } from "@modules/voxel/voxel.types"

export const VOXEL_FACE_POSITIVE_X = {
  tileX: 1,
  tileZ: 0,
} as const satisfies VoxelTileDelta

export const VOXEL_FACE_NEGATIVE_X = {
  tileX: -1,
  tileZ: 0,
} as const satisfies VoxelTileDelta

export const VOXEL_FACE_POSITIVE_Z = {
  tileX: 0,
  tileZ: 1,
} as const satisfies VoxelTileDelta

export const VOXEL_FACE_NEGATIVE_Z = {
  tileX: 0,
  tileZ: -1,
} as const satisfies VoxelTileDelta

/** Horizontal rook directions on the tile grid. */
export const VOXEL_HORIZONTAL_FACE_DELTAS = [
  VOXEL_FACE_POSITIVE_X,
  VOXEL_FACE_NEGATIVE_X,
  VOXEL_FACE_POSITIVE_Z,
  VOXEL_FACE_NEGATIVE_Z,
] as const
