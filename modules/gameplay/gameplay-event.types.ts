import type { VoxelTileCoord } from "@modules/voxel"

export type GameplayEventKind =
  | "session.reset"
  | "player.tile.enter"
  | "player.landed"
  | "player.void"
  | "player.hazard"
  | "player.death"
  | "player.died"
  | "player.damaged"
  | "player.healed"
  | "player.exhausted"
  | "player.respawned"
  | "checkpoint.activate"
  | "pickup.collected"
  | "story.revealed"
  | "objective.completed"
  | "objective.failed"
  | "health.changed"
  | "energy.changed"
  | "mana.changed"
  | "experience.gained"
  | "soul_points.gained"
  | "soul_points.spent"
  | "elemental.points.gained"
  | "player.level.increased"
  | "ability.failed"
  | "ability.activated"
  | "ability.completed"
  | "ability.interrupted"
  | "ability.unlocked"
  | "ability.equipped"
  | "ability.cooldown.started"
  | "ability.cooldown.completed"
  | "status_effect.applied"
  | "status_effect.removed"
  | "status_effect.expired"

export type GameplayEvent = Readonly<{
  id: number
  atMs: number
  sessionGeneration: number
  kind: GameplayEventKind
  tile?: VoxelTileCoord
  detail?: string
  amount?: number
}>

export type GameplayObjectiveKind =
  "reach_tile" | "visit_checkpoint" | "collect_resources"

export type GameplayObjectiveDefinition = Readonly<{
  id: string
  kind: GameplayObjectiveKind
  title: string
  tile?: VoxelTileCoord
  collectTarget?: number
  requiredFlag?: string
}>

export type GameplayObjectiveState = Readonly<{
  definition: GameplayObjectiveDefinition
  completed: boolean
}>
