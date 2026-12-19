import type { EnvironmentWorldGenerationConfig } from "@modules/environment/environment-world-generation.types"
import { environmentFillTileColumn } from "@modules/environment/utils/environment-fill-tile-column"
import { environmentFillTileWater } from "@modules/environment/utils/environment-fill-tile-water"
import { environmentPlaceStructuresAtTile } from "@modules/environment/utils/environment-place-structure"
import { environmentSampleBiomeDefinition } from "@modules/environment/utils/environment-sample-biome"
import {
  environmentColumnHeightCells,
  environmentIsLakeBasin,
  environmentIsRiverChannel,
} from "@modules/environment/utils/environment-terrain-column"
import type { VoxelTileCoord } from "@modules/voxel"
import { worldTileToFloorCellCoord } from "@modules/world"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export type EnvironmentTileGenerationStats = Readonly<{
  structuresPlaced: number
  waterCellsPlaced: number
  chunkKeys: readonly string[]
}>

function environmentResolveTileHeightCells(
  config: EnvironmentWorldGenerationConfig,
  biome: ReturnType<typeof environmentSampleBiomeDefinition>,
  tileX: number,
  tileZ: number
): number {
  let heightCells = environmentColumnHeightCells(config, biome, tileX, tileZ)
  if (environmentIsRiverChannel(config, biome, tileX, tileZ)) {
    heightCells = Math.max(1, heightCells - 2)
  }
  if (environmentIsLakeBasin(config, biome, tileX, tileZ)) {
    heightCells = Math.max(1, Math.min(heightCells, 2))
  }
  return heightCells
}

export function environmentGenerateTile(
  volume: WorldVoxelVolume,
  config: EnvironmentWorldGenerationConfig,
  tile: VoxelTileCoord
): EnvironmentTileGenerationStats {
  const biome = environmentSampleBiomeDefinition(config, tile.tileX, tile.tileZ)
  const heightCells = environmentResolveTileHeightCells(
    config,
    biome,
    tile.tileX,
    tile.tileZ
  )

  const floor = worldTileToFloorCellCoord(tile)
  const chunkKeys = new Set<string>()

  environmentFillTileColumn(
    volume,
    config,
    biome,
    tile.tileX,
    tile.tileZ,
    floor,
    heightCells,
    chunkKeys
  )

  const surfaceCell = { ...floor, cellY: WORLD_FLOOR_CELL_Y + heightCells - 1 }
  const structuresPlaced = environmentPlaceStructuresAtTile(
    volume,
    config,
    biome,
    tile,
    volume.getBlockId(surfaceCell),
    heightCells
  )

  const waterCellsPlaced = environmentFillTileWater(
    volume,
    biome,
    floor,
    chunkKeys
  )

  return {
    structuresPlaced,
    waterCellsPlaced,
    chunkKeys: [...chunkKeys],
  }
}
