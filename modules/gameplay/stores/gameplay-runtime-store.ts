import { GAMEPLAY_HEALTH_DEFAULT } from "@modules/gameplay/gameplay.constants"
import type { GameplayObjectiveState } from "@modules/gameplay/gameplay-event.types"
import type { VoxelTileCoord } from "@modules/voxel"
import { create } from "zustand"

export type GameplayRuntimeState = Readonly<{
  sessionGeneration: number | null
  health: number
  checkpointTile: VoxelTileCoord | null
  objectives: readonly GameplayObjectiveState[]
  allObjectivesComplete: boolean
}>

export const useGameplayRuntime = create<GameplayRuntimeState>(() => ({
  sessionGeneration: null,
  health: GAMEPLAY_HEALTH_DEFAULT,
  checkpointTile: null,
  objectives: [],
  allObjectivesComplete: false,
}))

export function gameplayRuntimeReset(sessionGeneration: number): void {
  useGameplayRuntime.setState(
    {
      sessionGeneration,
      health: GAMEPLAY_HEALTH_DEFAULT,
      checkpointTile: null,
      objectives: [],
      allObjectivesComplete: false,
    },
    true
  )
}

export function gameplayRuntimeSetObjectives(
  objectives: readonly GameplayObjectiveState[]
): void {
  useGameplayRuntime.setState({
    objectives,
    allObjectivesComplete:
      objectives.length > 0 && objectives.every((o) => o.completed),
  })
}
