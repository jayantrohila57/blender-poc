import type { EnvironmentBiomeDefinition } from "@modules/environment/environment-biome.types"
import type { EnvironmentWorldGenerationConfig } from "@modules/environment/environment-world-generation.types"
import {
  environmentDungeonRoomAt,
  environmentShouldCarveCave,
  environmentSurfaceBlockId,
} from "@modules/environment/utils/environment-terrain-column"
import type { VoxelCellCoord } from "@modules/voxel"
import { voxelChunkCoord, voxelChunkKey } from "@modules/voxel"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

export function environmentFillTileColumn(
  volume: WorldVoxelVolume,
  config: EnvironmentWorldGenerationConfig,
  biome: EnvironmentBiomeDefinition,
  tileX: number,
  tileZ: number,
  floor: VoxelCellCoord,
  heightCells: number,
  chunkKeys: Set<string>
): void {
  for (let layer = 0; layer < heightCells; layer++) {
    const cellY = WORLD_FLOOR_CELL_Y + layer
    const cell = { ...floor, cellY }
    chunkKeys.add(voxelChunkKey(voxelChunkCoord(cell)))

    if (
      environmentShouldCarveCave(
        config,
        biome,
        tileX,
        tileZ,
        layer,
        heightCells
      )
    ) {
      continue
    }

    const top = layer === heightCells - 1
    const blockId = top
      ? environmentSurfaceBlockId(config, biome, tileX, tileZ, cellY)
      : layer < heightCells - 3
        ? biome.surface.bedrock
        : biome.surface.subsurface

    const dungeonCavity =
      biome.id === "dungeons" &&
      environmentDungeonRoomAt(config, biome, tileX, tileZ) &&
      layer > 0 &&
      layer < heightCells - 1

    if (dungeonCavity) continue

    volume.placeBlock(cell, blockId)
  }
}
