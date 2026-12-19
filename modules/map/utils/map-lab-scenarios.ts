import type { MapLabVolumeLayout } from "@modules/map/utils/map-lab-volume-builders"
import {
  mapLabBounds,
  mapLabEmptyLayout,
  mapLabFillRect,
  mapLabLoadChunksNear,
  mapLabPlaceColumn,
} from "@modules/map/utils/map-lab-volume-builders"
import { VOXEL_BLOCK } from "@modules/voxel"
import { worldTileToFloorCellCoord } from "@modules/world/utils/world-tile-floor-cell"

export type MapLabScenarioId =
  | "flat"
  | "stairs"
  | "gaps-bridge"
  | "water-materials"
  | "negative-chunks"
  | "dynamic"

export type MapLabScenario = Readonly<{
  id: MapLabScenarioId
  title: string
  description: string
  build: () => MapLabVolumeLayout
}>

export const MAP_LAB_SCENARIOS: readonly MapLabScenario[] = [
  {
    id: "flat",
    title: "Flat terrain",
    description:
      "Open grass plate with demo markers only (not gameplay entities).",
    build() {
      const bounds = mapLabBounds(-12, 12, -12, 12)
      const layout = mapLabEmptyLayout(bounds, { tileX: 0, tileZ: 0 })
      mapLabFillRect(layout.volume, bounds)
      mapLabLoadChunksNear(layout.volume, layout.spawn, 2)
      return layout
    },
  },
  {
    id: "stairs",
    title: "Elevated stairs",
    description: "Stepped terrain along +X for elevation shading.",
    build() {
      const bounds = mapLabBounds(-4, 18, -6, 6)
      const layout = mapLabEmptyLayout(bounds, { tileX: -2, tileZ: 0 })
      mapLabFillRect(layout.volume, bounds, VOXEL_BLOCK.STONE)
      for (let step = 0; step < 8; step++) {
        mapLabPlaceColumn(
          layout.volume,
          { tileX: step * 2, tileZ: 0 },
          step + 2,
          VOXEL_BLOCK.GRASS
        )
      }
      mapLabLoadChunksNear(layout.volume, layout.spawn, 2)
      return layout
    },
  },
  {
    id: "gaps-bridge",
    title: "Gaps and bridge",
    description: "Void channels with a wood path bridge.",
    build() {
      const bounds = mapLabBounds(-10, 10, -10, 10)
      const layout = mapLabEmptyLayout(bounds, { tileX: -8, tileZ: 0 })
      mapLabFillRect(layout.volume, bounds, VOXEL_BLOCK.STONE)
      for (let tileZ = -3; tileZ <= 3; tileZ++) {
        if (tileZ === 0) continue
        for (let tileX = -6; tileX <= 6; tileX++) {
          layout.volume.removeBlock(worldTileToFloorCellCoord({ tileX, tileZ }))
        }
      }
      for (let tileX = -6; tileX <= 6; tileX++) {
        mapLabPlaceColumn(
          layout.volume,
          { tileX, tileZ: 0 },
          1,
          VOXEL_BLOCK.WOOD
        )
      }
      mapLabLoadChunksNear(layout.volume, layout.spawn, 2)
      return layout
    },
  },
  {
    id: "water-materials",
    title: "Water and materials",
    description: "Sand shore, water pool, and hazard tiles.",
    build() {
      const bounds = mapLabBounds(-14, 14, -14, 14)
      const layout = mapLabEmptyLayout(bounds, { tileX: -10, tileZ: -10 })
      mapLabFillRect(layout.volume, bounds, VOXEL_BLOCK.SAND)
      for (let tileX = 2; tileX <= 8; tileX++) {
        for (let tileZ = 2; tileZ <= 8; tileZ++) {
          mapLabPlaceColumn(
            layout.volume,
            { tileX, tileZ },
            1,
            VOXEL_BLOCK.WATER
          )
        }
      }
      mapLabPlaceColumn(
        layout.volume,
        { tileX: -5, tileZ: 5 },
        1,
        VOXEL_BLOCK.HAZARD
      )
      mapLabLoadChunksNear(layout.volume, layout.spawn, 2)
      return layout
    },
  },
  {
    id: "negative-chunks",
    title: "Negative coords & chunks",
    description:
      "Terrain spanning negative tiles; distant chunks left unloaded.",
    build() {
      const bounds = mapLabBounds(-24, 4, -24, 4)
      const layout = mapLabEmptyLayout(bounds, { tileX: -4, tileZ: -4 })
      mapLabFillRect(layout.volume, bounds)
      mapLabLoadChunksNear(layout.volume, layout.spawn, 1)
      return layout
    },
  },
  {
    id: "dynamic",
    title: "Dynamic voxels",
    description: "Sparse floor for live edits from the Map Lab panel.",
    build() {
      const bounds = mapLabBounds(-8, 8, -8, 8)
      const layout = mapLabEmptyLayout(bounds, { tileX: 0, tileZ: 0 })
      mapLabFillRect(layout.volume, bounds)
      mapLabLoadChunksNear(layout.volume, layout.spawn, 2)
      return layout
    },
  },
]
