import {
  type VoxelTileCoord,
  voxelChunkCoord,
  voxelChunkKey,
} from "@modules/voxel"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export function mapTileChunkLoaded(
  volume: WorldVoxelVolume,
  tile: VoxelTileCoord
): boolean {
  const origin = voxelChunkCoord({
    cellX: tile.tileX,
    cellY: WORLD_FLOOR_CELL_Y,
    cellZ: tile.tileZ,
  })
  const key = voxelChunkKey(origin)
  const chunk = volume.getChunks().find((entry) => entry.key === key)
  if (!chunk) {
    return false
  }
  return chunk.loaded
}

export function mapTileInUnloadedColumn(
  volume: WorldVoxelVolume,
  tileX: number,
  tileZ: number
): boolean {
  return !mapTileChunkLoaded(volume, { tileX, tileZ })
}
