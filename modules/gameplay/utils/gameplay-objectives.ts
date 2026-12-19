import type {
  GameplayObjectiveDefinition,
  GameplayObjectiveState,
} from "@modules/gameplay/gameplay-event.types"
import {
  gameplayRuntimeSetObjectives,
  useGameplayRuntime,
} from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayScenarioOnObjectiveCompleted } from "@modules/gameplay/utils/gameplay-scenario-attribute-session"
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

export function gameplayObjectivesOnTile(
  tile: VoxelTileCoord,
  visitedCheckpoint: boolean
): void {
  const { objectives } = useGameplayRuntime.getState()
  if (!objectives.length) return
  let changed = false
  const next = objectives.map((entry) => {
    if (entry.completed) return entry
    const { definition } = entry
    if (
      definition.kind === "reach_tile" &&
      !tilesEqual(definition.tile, tile)
    ) {
      return entry
    }
    if (definition.kind === "visit_checkpoint") {
      if (!tilesEqual(definition.tile, tile) || !visitedCheckpoint) return entry
    }
    changed = true
    gameplayPublish({
      kind: "objective.completed",
      tile,
      detail: definition.id,
    })
    gameplayScenarioOnObjectiveCompleted(definition.id)
    return { ...entry, completed: true }
  })
  if (!changed) return
  gameplayRuntimeSetObjectives(next)
}
