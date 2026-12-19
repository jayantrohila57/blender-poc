import {
  VOXEL_BLOCK,
  type VoxelBlockId,
  type VoxelTileCoord,
  voxelChunkCoord,
} from "@modules/voxel"
import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import type { WorldPlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldTileToFloorCellCoord } from "@modules/world/utils/world-tile-floor-cell"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export type MapLabVolumeLayout = Readonly<{
  volume: WorldVoxelVolume
  spawn: VoxelTileCoord
  bounds: WorldPlayableTileBounds
}>

export function mapLabBounds(
  minTileX: number,
  maxTileX: number,
  minTileZ: number,
  maxTileZ: number
): WorldPlayableTileBounds {
  return { minTileX, maxTileX, minTileZ, maxTileZ }
}

function floorCell(tile: VoxelTileCoord, rise = 0) {
  const floor = worldTileToFloorCellCoord(tile)
  return { ...floor, cellY: floor.cellY + rise }
}

export function mapLabPlaceColumn(
  volume: WorldVoxelVolume,
  tile: VoxelTileCoord,
  heightCells: number,
  topId: VoxelBlockId = VOXEL_BLOCK.GRASS,
  fillId: VoxelBlockId = VOXEL_BLOCK.DIRT
) {
  for (let layer = 0; layer < heightCells; layer++) {
    const cell = floorCell(tile, layer)
    volume.placeBlock(cell, layer === heightCells - 1 ? topId : fillId)
  }
}

export function mapLabFillRect(
  volume: WorldVoxelVolume,
  bounds: WorldPlayableTileBounds,
  blockId: VoxelBlockId = VOXEL_BLOCK.GRASS
) {
  for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX++) {
    for (let tileZ = bounds.minTileZ; tileZ <= bounds.maxTileZ; tileZ++) {
      mapLabPlaceColumn(volume, { tileX, tileZ }, 1, blockId)
    }
  }
}

export function mapLabLoadChunksNear(
  volume: WorldVoxelVolume,
  spawn: VoxelTileCoord,
  radius: number
) {
  const origin = voxelChunkCoord({
    cellX: spawn.tileX,
    cellY: WORLD_FLOOR_CELL_Y,
    cellZ: spawn.tileZ,
  })
  for (const chunk of volume.getChunks()) {
    const dx = chunk.origin.cellX - origin.cellX
    const dz = chunk.origin.cellZ - origin.cellZ
    const near = Math.abs(dx) <= radius && Math.abs(dz) <= radius
    volume.setChunkLoaded(chunk.key, near)
  }
}

export function mapLabEmptyLayout(
  bounds: WorldPlayableTileBounds,
  spawn: VoxelTileCoord
): MapLabVolumeLayout {
  return { volume: createWorldVoxelVolume(), spawn, bounds }
}
