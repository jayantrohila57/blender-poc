/** Roll validation tolerances aligned with {@link PLAYER_PHYSICS} (duplicate to keep `world` independent of `player`). */
export const WORLD_PLAYER_ROLL_PHYSICS = {
  groundContactToleranceMeters: 0.002,
  groundContactMaxLiftMeters: 0.04,
  /** Overlap depth beyond resting contact counts as penetration into solid voxels. */
  collisionPenetrationToleranceMeters: 0.002,
  /** Minimum fixed arc samples before adaptive swept refinement. */
  pathSampleCount: 4,
  sweptMaxSubdivisionDepth: 14,
  sweptMinSegmentRadians: Math.PI / 64,
  /** Subdivide when any cube corner moves farther than this between segment endpoints. */
  sweptMaxCornerDisplacementMeters: 0.12,
} as const
