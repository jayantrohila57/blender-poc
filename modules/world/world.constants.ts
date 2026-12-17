import { WORLD_GRID_UNIT } from "@modules/world/world-grid.constants"

export const WORLD_LAYOUT = {
  widthMeters: 20,
  depthMeters: 20,
  tileSizeMeters: WORLD_GRID_UNIT.tileSizeMeters,
  /** Slight lift above the ground mesh to avoid z-fighting. */
  gridElevationMeters: 0.01,
  gridVisible: true,
} as const
