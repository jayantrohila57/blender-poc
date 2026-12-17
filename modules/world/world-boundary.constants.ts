/** Invisible Rapier colliders along the playable rectangle (derived from layout + cube). */
export const WORLD_BOUNDARY_PHYSICS = {
  groundHalfThicknessMeters: 0.05,
  wallHalfThicknessMeters: 0.25,
  wallHalfHeightMeters: 1.25,
  friction: 1,
  restitution: 0,
} as const
