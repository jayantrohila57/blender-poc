import type {
  GameplayObjectiveDefinition,
  GameplayObjectiveState,
} from "@modules/gameplay/gameplay-event.types"
import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import {
  gameplayRuntimeSetObjectives,
  useGameplayRuntime,
} from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayScenarioOnObjectiveCompleted } from "@modules/gameplay/utils/gameplay-scenario-attribute-session"
import { useResourcesRuntime } from "@modules/resources"
import type { VoxelTileCoord } from "@modules/voxel"

export function gameplayObjectiveDefinitions(
  definitions: readonly GameplayObjectiveDefinition[]
): readonly GameplayObjectiveState[] {
  return definitions.map((definition) => ({ definition, completed: false }))
}

export function gameplayInstallObjectives(
  definitions: readonly GameplayObjectiveDefinition[]
): void {
  gameplayRuntimeSetObjectives(gameplayObjectiveDefinitions(definitions))
}

function tilesEqual(a: VoxelTileCoord, b: VoxelTileCoord): boolean {
  return a.tileX === b.tileX && a.tileZ === b.tileZ
}

function objectiveCompletesOnTile(
  definition: GameplayObjectiveDefinition,
  tile: VoxelTileCoord,
  visitedCheckpoint: boolean
): boolean {
  if (
    definition.requiredFlag &&
    !useGameplayPlayerAttributes.getState().grantedRewardIds[
      definition.requiredFlag
    ]
  )
    return false
  if (definition.kind === "collect_resources") return false
  if (!definition.tile || !tilesEqual(definition.tile, tile)) return false
  if (definition.kind === "visit_checkpoint" && !visitedCheckpoint) return false
  return true
}

export function gameplayObjectivesOnTile(
  tile: VoxelTileCoord,
  visitedCheckpoint: boolean
): void {
  const { objectives } = useGameplayRuntime.getState()
  if (!objectives.length) return
  let changed = false
  const next = objectives.map((entry) => {
    if (entry.completed) return entry
    if (!objectiveCompletesOnTile(entry.definition, tile, visitedCheckpoint))
      return entry
    changed = true
    return completeObjectiveEntry(entry, tile)
  })
  if (!changed) return
  gameplayRuntimeSetObjectives(next)
}

function completeObjectiveEntry(
  entry: GameplayObjectiveState,
  tile: VoxelTileCoord | null
): GameplayObjectiveState {
  gameplayPublish({
    kind: "objective.completed",
    tile: tile ?? undefined,
    detail: entry.definition.id,
  })
  gameplayScenarioOnObjectiveCompleted(entry.definition.id)
  return { ...entry, completed: true }
}

export function gameplayObjectivesOnCollectiblesChanged(): void {
  const collected = useResourcesRuntime.getState().collectibles
  const { objectives } = useGameplayRuntime.getState()
  if (!objectives.length) return
  let changed = false
  const next = objectives.map((entry) => {
    if (entry.completed) return entry
    const { definition } = entry
    if (definition.kind !== "collect_resources") return entry
    const target = definition.collectTarget ?? 1
    if (collected < target) return entry
    changed = true
    return completeObjectiveEntry(entry, null)
  })
  if (!changed) return
  gameplayRuntimeSetObjectives(next)
}
