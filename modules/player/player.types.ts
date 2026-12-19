import type { VoxelTileCoord, VoxelWorldPosition } from "@modules/voxel"

export type PlayerMovementState =
  "idle" | "rolling" | "falling" | "settling" | "landing"

/** Vertical support phase, coordinated with `PlayerMovementState`. */
export type PlayerGroundSupportState =
  "grounded" | "unsupported" | "falling" | "landing"

export type PlayerLandingDiagnostic = Readonly<{
  supportTopYMeters: number
  verticalSpeedMetersPerSecond: number
  fallDistanceMeters: number
  worldRevision: number
  recordedAtMs: number
}>

export type PlayerPosition = VoxelWorldPosition

export type PlayerTilePosition = VoxelTileCoord

export type PlayerOrientationQuaternion = {
  x: number
  y: number
  z: number
  w: number
}
