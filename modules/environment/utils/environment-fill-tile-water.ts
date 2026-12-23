import type { EnvironmentBiomeDefinition } from "@modules/environment/environment-biome.types"
import { VOXEL_BLOCK, type VoxelCellCoord } from "@modules/voxel"
import { voxelChunkCoord, voxelChunkKey } from "@modules/voxel"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export function environmentFillTileWater(
  volume: WorldVoxelVolume,
  biome: EnvironmentBiomeDefinition,
  floor: VoxelCellCoord,
  chunkKeys: Set<string>
): number {
  const level = biome.water.waterLevelCells
  if (level === null) return 0

  let waterCellsPlaced = 0
  for (let cellY = WORLD_FLOOR_CELL_Y; cellY <= level; cellY++) {
    const cell = { ...floor, cellY }
    if (volume.getBlockId(cell) === VOXEL_BLOCK.AIR) {
      volume.placeBlock(cell, VOXEL_BLOCK.WATER)
      waterCellsPlaced += 1
      chunkKeys.add(voxelChunkKey(voxelChunkCoord(cell)))
    }
  }
  return waterCellsPlaced
}