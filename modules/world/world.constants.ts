import { VOXEL_UNIT } from "@modules/voxel"

export const WORLD_LAYOUT = {
  widthMeters: 20,
  depthMeters: 20,
  tileSizeMeters: VOXEL_UNIT.tileSizeMeters,
  /** Slight lift above the ground mesh to avoid z-fighting. */
  gridElevationMeters: 0.01,
  gridVisible: true,
} as const