import {
  VOXEL_BLOCK,
  type VoxelBlockId,
  type VoxelTileCoord,
} from "@modules/voxel"
import { worldQueryTileSupportTopYMeters } from "@modules/world"
import { worldTileToFloorCellCoord } from "@modules/world/utils/world-tile-floor-cell"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

function placeOnSurface(
  volume: WorldVoxelVolume,
  tile: VoxelTileCoord,
  blockId: VoxelBlockId
) {
  const context = {
    revision: volume.getRevision(),
    getBlockId: (cell: Parameters<WorldVoxelVolume["getBlockId"]>[0]) =>
      volume.getBlockId(cell),
    getSolidTops: (cellX: number, cellZ: number) =>
      volume.getSolidTops(cellX, cellZ),
  }
  const top = worldQueryTileSupportTopYMeters(context, tile)
  if (top === null) return
  const floor = worldTileToFloorCellCoord(tile)
  const cellY = Math.max(floor.cellY, Math.floor(top / 1) - 1)
  volume.placeBlock({ cellX: tile.tileX, cellY, cellZ: tile.tileZ }, blockId)
}

export function gamePrototypePlaceIntegrationMarkers(
  volume: WorldVoxelVolume,
  spawn: VoxelTileCoord,
  destination: VoxelTileCoord
): VoxelTileCoord {
  placeOnSurface(volume, destination, VOXEL_BLOCK.DESTINATION)
  placeOnSurface(
    volume,
    { tileX: spawn.tileX + 12, tileZ: spawn.tileZ + 4 },
    VOXEL_BLOCK.CHECKPOINT
  )
  placeOnSurface(
    volume,
    { tileX: spawn.tileX + 6, tileZ: spawn.tileZ + 8 },
    VOXEL_BLOCK.COLLECTIBLE
  )
  placeOnSurface(
    volume,
    { tileX: spawn.tileX + 10, tileZ: spawn.tileZ },
    VOXEL_BLOCK.CRATE
  )
  placeOnSurface(
    volume,
    { tileX: spawn.tileX + 14, tileZ: spawn.tileZ + 2 },
    VOXEL_BLOCK.SWITCH
  )
  return destination
}
