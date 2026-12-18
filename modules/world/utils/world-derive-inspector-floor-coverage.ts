import type { WorldPlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldTileToFloorCellCoord } from "@modules/world/utils/world-tile-floor-cell"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export type WorldInspectorFloorCoverage = {
  playableTileCount: number
  floorOccupiedTileCount: number
}

export function worldDeriveInspectorFloorCoverage(
  volume: WorldVoxelVolume,
  bounds: WorldPlayableTileBounds
): WorldInspectorFloorCoverage {
  const playableTileCount =
    (bounds.maxTileX - bounds.minTileX + 1) *
    (bounds.maxTileZ - bounds.minTileZ + 1)

  let floorOccupiedTileCount = 0
  for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX += 1) {
    for (let tileZ = bounds.minTileZ; tileZ <= bounds.maxTileZ; tileZ += 1) {
      if (volume.isOccupied(worldTileToFloorCellCoord({ tileX, tileZ }))) {
        floorOccupiedTileCount += 1
      }
    }
  }

  return { playableTileCount, floorOccupiedTileCount }
}
