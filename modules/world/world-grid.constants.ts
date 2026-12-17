/** Single source of truth for cube footprint, tiles, rolls, and roll pivot geometry. */
export const WORLD_GRID_UNIT = {
  cubeFootprintMeters: 1,
  tileSizeMeters: 1,
} as const

export const WORLD_GRID_ROLL = {
  distanceMeters: WORLD_GRID_UNIT.tileSizeMeters,
  cubeHalfExtentMeters: WORLD_GRID_UNIT.cubeFootprintMeters / 2,
  cubeCenterHeightMeters: WORLD_GRID_UNIT.cubeFootprintMeters / 2,
} as const
