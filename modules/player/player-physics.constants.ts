import { PHYSICS_WORLD } from "@modules/physics"
import type { PlayerImmersion } from "@modules/player/player.types"
import { VOXEL_BOUNDARY_PHYSICS, VOXEL_CUBE_BODY } from "@modules/voxel"

export const PLAYER_SWIM_ENTER_FRACTION = 0.35

/** Two quarter-turns per airborne tile, one revolution for a two-tile leap. */
export const PLAYER_AIR_QUARTER_TURNS_PER_TILE = 2

export const PLAYER_DRY: PlayerImmersion = {
  fraction: 0,
  surfaceY: null,
  buoyancy: 0,
  speedFactor: 1,
  currentX: 0,
  currentZ: 0,
}

const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
export const PLAYER_PHYSICS = {
  friction: VOXEL_BOUNDARY_PHYSICS.friction,
  restitution: VOXEL_BOUNDARY_PHYSICS.restitution,
  cuboidHalfExtentsMeters: [half, half, half] as const,
  dt: PHYSICS_WORLD.fixedTimestepSeconds,
}

export const PLAYER_MOTION_DEFAULTS = {
  rollSpeed: 6,
  gravity: PHYSICS_WORLD.gravityMetersPerSecondSquared as number,
  jumpHeight: 1.6,
  jumpVelocity: 0,
  jumpTiles: 2,
  airControl: 1,
  jumpBufferMs: 180,
  coyoteMs: 110,
  stepTiles: 1,
  climbSpeed: 5,
  allowDrops: true,
  recoveryY: -24,
  buoyancy: 1.5,
  waterDrag: 5,
  swimSpeed: 4,
  swimUpSpeed: 4.5,
}

export type PlayerTuning = typeof PLAYER_MOTION_DEFAULTS

/** Numeric controls: label, min, max, increment. */
export const PLAYER_TUNING_FIELDS = {
  rollSpeed: ["Roll m/s", 1, 12, 0.5],
  gravity: ["Gravity m/s²", 2, 40, 0.01],
  jumpHeight: ["Jump m", 0.25, 5, 0.05],
  jumpVelocity: ["Launch m/s (0 = auto)", 0, 15, 0.1],
  jumpTiles: ["Jump tiles", 1, 5, 1],
  airControl: ["Air steering", 0, 1, 0.1],
  jumpBufferMs: ["Buffer ms", 0, 500, 10],
  coyoteMs: ["Coyote ms", 0, 300, 10],
  stepTiles: ["Max step tiles", 0, 3, 1],
  climbSpeed: ["Climb m/s", 1, 12, 0.5],
  recoveryY: ["Recovery Y", -100, -1, 1],
  buoyancy: ["Buoyancy ×", 0, 3, 0.05],
  waterDrag: ["Water drag /s", 0, 15, 0.25],
  swimSpeed: ["Swim m/s", 1, 10, 0.25],
  swimUpSpeed: ["Upstroke m/s", 1, 10, 0.25],
} as const satisfies Record<
  Exclude<keyof PlayerTuning, "allowDrops">,
  readonly [string, number, number, number]
>
