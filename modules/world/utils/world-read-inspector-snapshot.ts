import { worldDeriveTileCount } from "@modules/world/utils/world-derive-tile-count"
import { WORLD_LAYOUT } from "@modules/world/world.constants"

export type WorldInspectorSnapshot = {
  widthMeters: number
  depthMeters: number
  tileSizeMeters: number
  tileCount: number
  gridVisible: boolean
}

export function worldReadInspectorSnapshot(): WorldInspectorSnapshot {
  const { widthMeters, depthMeters, tileSizeMeters, gridVisible } = WORLD_LAYOUT

  return {
    widthMeters,
    depthMeters,
    tileSizeMeters,
    tileCount: worldDeriveTileCount(widthMeters, depthMeters, tileSizeMeters),
    gridVisible,
  }
}
