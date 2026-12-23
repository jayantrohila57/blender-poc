import { useGameplayRuntime } from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayApplyHazardDamage } from "@modules/gameplay/utils/gameplay-hazards"
import type { PlayerFrame } from "@modules/player"
import type { VoxelTileCoord } from "@modules/voxel"
import { VOXEL_BLOCK } from "@modules/voxel"
import { worldPeekGameSession } from "@modules/world"
import { create } from "zustand"

export type GameplayGroundFeature = Readonly<{
  id: string
  tile: VoxelTileCoord
  kind: "checkpoint" | "hazard"
  color: string
  damage?: number
  /** The shallow spring footprint, relative to its safe center tile. */
  springShape?: "compact" | "pool" | "wide"
}>

const SPRING_SHAPES = {
  compact: [
    [0, 0],
    [1, 0],
    [0, 1],
    [0, -1],
    [1, -1],
    [1, 1],
  ],
  pool: [
    [0, 0],
    [-1, 0],
    [1, 0],
    [0, -1],
    [1, -1],
    [0, 1],
  ],
  wide: [
    [0, 0],
    [-1, 0],
    [1, 0],
    [0, -1],
    [-1, -1],
    [0, 1],
    [1, 1],
  ],
} as const
export function gameplayGroundFeatureTiles(
  feature: GameplayGroundFeature
): readonly VoxelTileCoord[] {
  if (feature.kind !== "checkpoint") return [feature.tile]
  const shape = feature.springShape ?? "pool"
  return SPRING_SHAPES[shape].map(([x, z]) => ({
    tileX: feature.tile.tileX + x,
    tileZ: feature.tile.tileZ + z,
  }))
}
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
    if (
      !gameplayGroundFeatureTiles(feature).some(
        (tile) => tile.tileX === tileX && tile.tileZ === tileZ
      )
    )
      continue
    activateFeature(feature)
  }
}

function activateFeature(feature: GameplayGroundFeature) {
  if (feature.kind === "hazard") {
    gameplayApplyHazardDamage(feature.id, feature.damage ?? 1)
    return
  }
  const volume = worldPeekGameSession()?.volume
  if (
    !volume?.getSolidTops(feature.tile.tileX, feature.tile.tileZ).includes(0) ||
    volume.getBlockId({
      cellX: feature.tile.tileX,
      cellY: 0,
      cellZ: feature.tile.tileZ,
    }) !== VOXEL_BLOCK.AIR
  )
    return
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
