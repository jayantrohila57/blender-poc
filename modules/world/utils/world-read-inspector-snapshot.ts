import { worldDeriveTileCount } from "@modules/world/utils/world-derive-tile-count"
import { worldPeekGameSession } from "@modules/world/utils/world-game-session"
import { WORLD_LAYOUT } from "@modules/world/world.constants"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export type WorldInspectorSnapshot = {
  widthMeters: number
  depthMeters: number
  tileSizeMeters: number
  tileCount: number
  gridVisible: boolean
  voxelRevision: number | null
  occupiedCellCount: number | null
}

function worldCountOccupiedCells(volume: WorldVoxelVolume): number {
  let count = 0
  volume.forEachOccupiedCell(() => {
    count += 1
  })
  return count
}

export function worldReadInspectorSnapshot(): WorldInspectorSnapshot {
  const { widthMeters, depthMeters, tileSizeMeters, gridVisible } = WORLD_LAYOUT
  const session = worldPeekGameSession()

  return {
    widthMeters,
    depthMeters,
    tileSizeMeters,
    tileCount: worldDeriveTileCount(widthMeters, depthMeters, tileSizeMeters),
    gridVisible,
    voxelRevision: session?.getRevision() ?? null,
    occupiedCellCount: session
      ? worldCountOccupiedCells(session.volume)
      : null,
  }
}