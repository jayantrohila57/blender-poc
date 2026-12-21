import {
  mapLabBounds,
  mapLabEmptyLayout,
  mapLabFillRect,
  mapLabLoadChunksNear,
} from "@modules/map/utils/map-lab-volume-builders"

export function abilitiesLabBuildArena() {
  const bounds = mapLabBounds(-8, 8, -8, 8)
  const layout = mapLabEmptyLayout(bounds, { tileX: 0, tileZ: 0 })
  mapLabFillRect(layout.volume, bounds)
  mapLabLoadChunksNear(layout.volume, layout.spawn, 2)
  return layout
}
