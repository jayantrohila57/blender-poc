import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { usePlayerStore } from "@modules/player"
import type { VoxelTileCoord } from "@modules/voxel"
import { create } from "zustand"

export type GameplayDialogue = Readonly<{
  minimumLevel: number
  flag: string
  /** Prerequisite story flags or idempotent reward IDs from the shared registry. */
  requiredRewardIds?: readonly string[]
  lines: readonly string[]
}>
export type GameplayEncounter = Readonly<{
  id: string
  name: string
  tile: VoxelTileCoord
  radius: number
  color: string
  dialogues: readonly GameplayDialogue[]
  lockedLine: string
}>
export const useGameplayEncounters = create<{
  entries: readonly GameplayEncounter[]
}>(() => ({ entries: [] }))
export function gameplayEncountersReset(
  entries: readonly GameplayEncounter[] = []
) {
  useGameplayEncounters.setState({ entries })
}
export function gameplayEncounterInRange(
  entry: GameplayEncounter,
  tile: VoxelTileCoord
) {
  return (
    Math.hypot(entry.tile.tileX - tile.tileX, entry.tile.tileZ - tile.tileZ) <=
    entry.radius
  )
}
export function gameplayEncounterDialogue(
  entry: GameplayEncounter,
  level: number,
  rewards = useGameplayPlayerAttributes.getState().grantedRewardIds
) {
  return [...entry.dialogues]
    .reverse()
    .find(
      (dialogue) =>
        level >= dialogue.minimumLevel &&
        (rewards[dialogue.flag] ||
          (dialogue.requiredRewardIds ?? []).every((id) => rewards[id]))
    )
}
export function gameplayCompleteEncounter(id: string, flag: string) {
  const entry = useGameplayEncounters
    .getState()
    .entries.find((item) => item.id === id)
  const state = useGameplayPlayerAttributes.getState()
  const player = usePlayerStore.getState()
  if (
    !entry ||
    state.lifecycle !== "alive" ||
    !gameplayEncounterInRange(entry, player.tilePosition)
  )
    return false
  const dialogue = gameplayEncounterDialogue(entry, state.level)
  if (!dialogue || dialogue.flag !== flag) return false
  if (!state.grantedRewardIds[flag]) {
    useGameplayPlayerAttributes.setState({
      grantedRewardIds: { ...state.grantedRewardIds, [flag]: true },
    })
    gameplayPublish({ kind: "story.revealed", detail: flag, tile: entry.tile })
  }
  return true
}
