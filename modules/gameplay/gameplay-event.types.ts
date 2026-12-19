import type { VoxelTileCoord } from "@modules/voxel"

export type GameplayEventKind =
  | "session.reset"
  | "player.tile.enter"
  | "player.landed"
  | "player.void"
  | "player.hazard"
  | "player.death"
  | "checkpoint.activate"
  | "objective.completed"
  | "objective.failed"

export type GameplayEvent = Readonly<{
  id: number
  atMs: number
  sessionGeneration: number
  kind: GameplayEventKind
  tile?: VoxelTileCoord
  detail?: string
}>

export type GameplayObjectiveKind = "reach_tile" | "visit_checkpoint"

export type GameplayObjectiveDefinition = Readonly<{
  id: string
  kind: GameplayObjectiveKind
  title: string
  tile: VoxelTileCoord
}>

export type GameplayObjectiveState = Readonly<{
  definition: GameplayObjectiveDefinition
  completed: boolean
}>
