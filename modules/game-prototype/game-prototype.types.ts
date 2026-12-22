import type { EnvironmentWorldGenerationConfig } from "@modules/environment/environment-world-generation.types"
import type { VoxelTileCoord } from "@modules/voxel"

export type GamePrototypeLifecyclePhase =
  | "initializing"
  | "loading"
  | "ready"
  | "playing"
  | "paused"
  | "completed"
  | "failed"

export type GamePrototypeWorldConfig = Readonly<{
  generation: EnvironmentWorldGenerationConfig
  /** Spiral search starts here for a solid spawn (avoid default 0,0 water). */
  preferredSpawnTile: VoxelTileCoord
  destinationTile: VoxelTileCoord
}>

export type GamePrototypePlayerConfig = Readonly<{
  movementSpeedFactor: number
}>

export type GamePrototypeRuntimeConfig = Readonly<{
  world: GamePrototypeWorldConfig
  player: GamePrototypePlayerConfig
  showGrid: boolean
}>

export type GamePrototypeSessionMeta = Readonly<{
  startedAtMs: number | null
  elapsedPlayingMs: number
  sessionId: string | null
}>
