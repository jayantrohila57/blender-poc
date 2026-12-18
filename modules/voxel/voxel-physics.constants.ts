/** Rapier colliders for floor and outer playfield walls (SI units). */
export const VOXEL_BOUNDARY_PHYSICS = {
  friction: 1,
  groundHalfThicknessMeters: 0.05,
  restitution: 0,
  wallHalfHeightMeters: 1.25,
  wallHalfThicknessMeters: 0.25,
} as const
