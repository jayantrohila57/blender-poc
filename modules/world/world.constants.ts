import type { VoxelTileCoord } from "@modules/voxel"
import { VOXEL_BLOCK, VOXEL_UNIT } from "@modules/voxel"

/** Floor voxel layer: cell occupies y ∈ [-1, 0]; upper surface at y = 0. */
export const WORLD_FLOOR_CELL_Y = -1 as const

export const WORLD_DEFAULT_FLOOR_BLOCK_ID = VOXEL_BLOCK.GRASS

/** Must match `PLAYER_WORLD.initialTile` in `modules/player`. */
export const WORLD_DEFAULT_SPAWN_TILE = {
  tileX: 0,
  tileZ: 0,
} as const satisfies VoxelTileCoord

/** Grass floor cells placed by `worldSeedFlatPlayfieldFloor` on the default layout. */
export const WORLD_SEEDED_FLOOR_CELL_COUNT = 400 as const

/** Bound v1 parsing and sparse chunk allocation, including adversarial scattered cells. */
export const WORLD_SESSION_LIMITS = {
  maxCoordinate: 32_767,
  maxCells: 1_048_576,
  maxChunks: 16_384,
  maxJsonCharacters: 96 * 1024 * 1024,
} as const

export const WORLD_LAYOUT = {
  widthMeters: 20,
  depthMeters: 20,
  tileSizeMeters: VOXEL_UNIT.tileSizeMeters,
  /** Slight lift above the ground mesh to avoid z-fighting. */
  gridElevationMeters: 0.01,
  gridVisible: true,
} as const
