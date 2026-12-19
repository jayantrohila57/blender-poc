import type { GameplayObjectiveState } from "@modules/gameplay/gameplay-event.types"
import type { VoxelTileCoord } from "@modules/voxel"
import { create } from "zustand"

export type GameplayRuntimeState = Readonly<{
  sessionGeneration: number | null
  checkpointTile: VoxelTileCoord | null
  objectives: readonly GameplayObjectiveState[]
  allObjectivesComplete: boolean
}>

export const useGameplayRuntime = create<GameplayRuntimeState>(() => ({
  sessionGeneration: null,
  checkpointTile: null,
  objectives: [],
  allObjectivesComplete: false,
}))

export function gameplayRuntimeReset(sessionGeneration: number): void {
  useGameplayRuntime.setState(
    {
      sessionGeneration,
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
