import type { PlayerTuning } from "@modules/player/player-physics.constants"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import type { PlayerRollValidationRejectReason } from "@modules/player/utils/player-roll-validation-diagnostics.types"
import type { VoxelTileCoord, VoxelWorldPosition } from "@modules/voxel"

export type PlayerPosition = VoxelWorldPosition

export type PlayerTilePosition = VoxelTileCoord

/** Water properties weighted by the fraction of the body in each cell. */
export type PlayerImmersion = Readonly<{
  fraction: number
  surfaceY: number | null
  buoyancy: number
  speedFactor: number
  currentX: number
  currentZ: number
}>

export type PlayerEdge = {
  target: PlayerTilePosition
  tick: number
  ticks: number
}

export type PlayerSwim = {
  phase: "swimming"
  tuning: PlayerTuning
  vy: number
  /** True after a paid swimBurst upstroke until jump is released. */
  upstrokeAuthorized?: boolean
  direction: PlayerInputDirection | null
  segment: PlayerEdge | null
}

export type PlayerRoll = {
  phase: "climbing" | "rolling"
  origin: PlayerPosition
  orientation: PlayerOrientationQuaternion
  direction: PlayerInputDirection
  target: PlayerTilePosition
  rise: number
  tick: number
  ticks: number
  rollTicks: number
  coastTiles: number
}

export type PlayerAir = {
  phase: "jumping" | "falling"
  tuning: PlayerTuning
  vy: number
  peak: number
  coyote: number
  direction: PlayerInputDirection | null
  remaining: number
  segment: {
    target: PlayerTilePosition
    tick: number
    ticks: number
    orientation: PlayerOrientationQuaternion
  } | null
}

export type PlayerMotion =
  | PlayerRoll
  | PlayerAir
  | PlayerSwim
  | { phase: "sliding"; direction: PlayerInputDirection; remaining: number }
  | {
      phase: "idle" | "landing" | "respawning"
    }
  | { phase: "blocked"; direction: PlayerInputDirection; tuning: PlayerTuning }
export type PlayerMovementState = PlayerMotion["phase"]
export type PlayerCollision =
  PlayerRollValidationRejectReason | "ground" | "world edit" | "void" | null

export type PlayerFrame = {
  motion: PlayerMotion
  tilePosition: PlayerTilePosition
  position: PlayerPosition
  orientationQuaternion: PlayerOrientationQuaternion
  immersion: PlayerImmersion
  supportTopYMeters: number | null
  collision: PlayerCollision
  revision: number
}

export type PlayerLandingDiagnostic = Readonly<{
  supportTopYMeters: number
  verticalSpeedMetersPerSecond: number
  fallDistanceMeters: number
  worldRevision: number
  recordedAtMs: number
}>

export type PlayerOrientationQuaternion = {
  x: number
  y: number
  z: number
  w: number
}

export type PlayerRespawnRequest = Readonly<{
  generation: number
  tile: VoxelTileCoord | undefined
  orientation: PlayerOrientationQuaternion | undefined
  centerY: number | undefined
}>
