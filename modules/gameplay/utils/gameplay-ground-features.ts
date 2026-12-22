import { useGameplayRuntime } from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayApplyHazardDamage } from "@modules/gameplay/utils/gameplay-hazards"
import type { PlayerFrame } from "@modules/player"
import type { VoxelTileCoord } from "@modules/voxel"
import { create } from "zustand"

export type GameplayGroundFeature = Readonly<{
  id: string
  tile: VoxelTileCoord
  kind: "checkpoint" | "hazard"
  color: string
  damage?: number
}>

export const useGameplayGroundFeatures = create<{
  features: readonly GameplayGroundFeature[]
}>(() => ({ features: [] }))
let previous: string | null = null

export function gameplayGroundFeaturesReset(
  features: readonly GameplayGroundFeature[] = []
) {
  previous = null
  useGameplayGroundFeatures.setState({ features })
}

export function gameplayGroundFeaturesObserve(frame: PlayerFrame) {
  if (frame.motion.phase === "respawning") {
    previous = null
    return
  }
  if (
    frame.motion.phase !== "idle" &&
    frame.motion.phase !== "landing" &&
    frame.motion.phase !== "blocked"
  )
    return
  if (
    frame.supportTopYMeters === null ||
    Math.abs(frame.supportTopYMeters) > 0.01
  )
    return
  const { tileX, tileZ } = frame.tilePosition
  const key = `${tileX},${tileZ}`
  if (key === previous) return
  previous = key
  for (const feature of useGameplayGroundFeatures.getState().features) {
    if (feature.tile.tileX !== tileX || feature.tile.tileZ !== tileZ) continue
    activateFeature(feature)
  }
}

function activateFeature(feature: GameplayGroundFeature) {
  if (feature.kind === "hazard") {
    gameplayApplyHazardDamage(feature.id, feature.damage ?? 1)
    return
  }
  const current = useGameplayRuntime.getState().checkpointTile
  if (
    current?.tileX === feature.tile.tileX &&
    current.tileZ === feature.tile.tileZ
  )
    return
  useGameplayRuntime.setState({ checkpointTile: { ...feature.tile } })
  gameplayPublish({
    kind: "checkpoint.activate",
    tile: feature.tile,
    detail: feature.id,
  })
}
