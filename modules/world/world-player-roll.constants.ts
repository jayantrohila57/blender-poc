/** Roll validation tolerances aligned with {@link PLAYER_PHYSICS} (duplicate to keep `world` independent of `player`). */
export const WORLD_PLAYER_ROLL_PHYSICS = {
  groundContactToleranceMeters: 0.002,
  pathSampleCount: 16,
} as const