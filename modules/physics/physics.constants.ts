/** Rapier world tuning (SI units). Game collider sizing lives in `modules/voxel`. */
export const PHYSICS_WORLD = {
  gravityMetersPerSecondSquared: 9.81,
  /** Matches `ScenePhysicsProvider` / Rapier `Physics` timeStep. */
  fixedTimestepSeconds: 1 / 60,
} as const
