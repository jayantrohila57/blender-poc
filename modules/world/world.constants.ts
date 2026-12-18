import type { VoxelTileCoord } from "@modules/voxel"
import { VOXEL_UNIT } from "@modules/voxel"

/** Floor voxel layer: cell occupies y ∈ [-1, 0]; upper surface at y = 0. */
export const WORLD_FLOOR_CELL_Y = -1 as const

export const WORLD_DEFAULT_FLOOR_BLOCK_ID = "grass" as const

/** Must match `PLAYER_WORLD.initialTile` in `modules/player`. */
export const WORLD_DEFAULT_SPAWN_TILE = {
  tileX: 0,
  tileZ: 0,
} as const satisfies VoxelTileCoord

/** Grass floor cells placed by `worldSeedFlatPlayfieldFloor` on the default layout. */
export const WORLD_SEEDED_FLOOR_CELL_COUNT = 400 as const

export const WORLD_LAYOUT = {
  widthMeters: 20,
  depthMeters: 20,
  tileSizeMeters: VOXEL_UNIT.tileSizeMeters,
  /** Slight lift above the ground mesh to avoid z-fighting. */
  gridElevationMeters: 0.01,
  gridVisible: true,
} as const
