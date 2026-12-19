import {
  VOXEL_BLOCK,
  VOXEL_FACE_NEGATIVE_X,
  VOXEL_FACE_NEGATIVE_Z,
  VOXEL_FACE_POSITIVE_X,
  VOXEL_FACE_POSITIVE_Z,
  type VoxelBlockId,
  type VoxelCellCoord,
  type VoxelTileCoord,
  voxelAddTileDelta,
  voxelChunkCoord,
} from "@modules/voxel"
import { createWorldVoxelVolume } from "@modules/world/utils/world-create-voxel-volume"
import type { WorldPlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldTileToFloorCellCoord } from "@modules/world/utils/world-tile-floor-cell"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export type LabVolumeLayout = Readonly<{
  volume: WorldVoxelVolume
  spawn: VoxelTileCoord
  bounds: WorldPlayableTileBounds
}>

export function labBoundsFromTiles(
  minTileX: number,
  maxTileX: number,
  minTileZ: number,
  maxTileZ: number
): WorldPlayableTileBounds {
  return { minTileX, maxTileX, minTileZ, maxTileZ }
}

export function labEmptyVolume(
  bounds: WorldPlayableTileBounds,
  spawn: VoxelTileCoord
): LabVolumeLayout {
  return { volume: createWorldVoxelVolume(), spawn, bounds }
}

export function labFloorCell(
  tile: VoxelTileCoord,
  riseCells = 0
): VoxelCellCoord {
  const floor = worldTileToFloorCellCoord(tile)
  return { ...floor, cellY: floor.cellY + riseCells }
}

export function labPlaceColumn(
  volume: WorldVoxelVolume,
  tile: VoxelTileCoord,
  heightCells: number,
  topId: VoxelBlockId = VOXEL_BLOCK.GRASS,
  fillId: VoxelBlockId = VOXEL_BLOCK.DIRT
) {
  for (let layer = 0; layer < heightCells; layer++) {
    const cell = labFloorCell(tile, layer)
    volume.placeBlock(cell, layer === heightCells - 1 ? topId : fillId)
  }
}

export function labFillRect(
  volume: WorldVoxelVolume,
  bounds: WorldPlayableTileBounds,
  blockId: VoxelBlockId = VOXEL_BLOCK.GRASS
) {
  for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX++) {
    for (let tileZ = bounds.minTileZ; tileZ <= bounds.maxTileZ; tileZ++) {
      labPlaceColumn(volume, { tileX, tileZ }, 1, blockId)
    }
  }
}

export function labWallPerimeter(
  volume: WorldVoxelVolume,
  bounds: WorldPlayableTileBounds,
  heightCells = 3
) {
  for (let tileX = bounds.minTileX; tileX <= bounds.maxTileX; tileX++) {
    labPlaceColumn(
      volume,
      { tileX, tileZ: bounds.minTileZ },
      heightCells,
      VOXEL_BLOCK.BEDROCK,
      VOXEL_BLOCK.STONE
    )
    labPlaceColumn(
      volume,
      { tileX, tileZ: bounds.maxTileZ },
      heightCells,
      VOXEL_BLOCK.BEDROCK,
      VOXEL_BLOCK.STONE
    )
  }
  for (let tileZ = bounds.minTileZ + 1; tileZ < bounds.maxTileZ; tileZ++) {
    labPlaceColumn(
      volume,
      { tileX: bounds.minTileX, tileZ },
      heightCells,
      VOXEL_BLOCK.BEDROCK,
      VOXEL_BLOCK.STONE
    )
    labPlaceColumn(
      volume,
      { tileX: bounds.maxTileX, tileZ },
      heightCells,
      VOXEL_BLOCK.BEDROCK,
      VOXEL_BLOCK.STONE
    )
  }
}

export function labLoadChunksNearSpawn(
  volume: WorldVoxelVolume,
  spawn: VoxelTileCoord,
  chunkRadius: number
) {
  const origin = voxelChunkCoord({
    cellX: spawn.tileX,
    cellY: WORLD_FLOOR_CELL_Y,
    cellZ: spawn.tileZ,
  })
  for (const info of volume.getChunks()) {
    const parts = info.key.split(",").map(Number)
    const cx = parts[0] ?? 0
    const cz = parts[2] ?? 0
    const loaded =
      Math.abs(cx - origin.cellX) <= chunkRadius &&
      Math.abs(cz - origin.cellZ) <= chunkRadius
    volume.setChunkLoaded(info.key, loaded)
  }
}

export function labTileOffset(
  origin: VoxelTileCoord,
  deltaX: number,
  deltaZ: number
): VoxelTileCoord {
  let tile = { ...origin }
  if (deltaX > 0) {
    for (let i = 0; i < deltaX; i++)
      tile = voxelAddTileDelta(tile, VOXEL_FACE_POSITIVE_X)
  } else if (deltaX < 0) {
    for (let i = 0; i < -deltaX; i++)
      tile = voxelAddTileDelta(tile, VOXEL_FACE_NEGATIVE_X)
  }
  if (deltaZ > 0) {
    for (let i = 0; i < deltaZ; i++)
      tile = voxelAddTileDelta(tile, VOXEL_FACE_POSITIVE_Z)
  } else if (deltaZ < 0) {
    for (let i = 0; i < -deltaZ; i++)
      tile = voxelAddTileDelta(tile, VOXEL_FACE_NEGATIVE_Z)
  }
  return tile
}

export function labHash(seed: number, n: number): number {
  let h = Math.imul(seed ^ n, 1_046_729)
  h = Math.imul(h ^ (h >>> 16), 1_036_979)
  return (h >>> 0) % 1_000_000
}
