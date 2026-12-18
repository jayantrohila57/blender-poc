import { VOXEL_UNIT } from "@modules/voxel/voxel-unit.constants"

/** Resting pose and roll step for a unit cube on the ground (y = 0). */
export const VOXEL_CUBE_BODY = {
  cubeHalfExtentMeters: VOXEL_UNIT.cubeFootprintMeters / 2,
  cubeCenterHeightMeters: VOXEL_UNIT.cubeFootprintMeters / 2,
  rollDistanceMeters: VOXEL_UNIT.tileSizeMeters,
} as const
