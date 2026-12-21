import type { EnvironmentBiomeDefinition } from "@modules/environment/environment-biome.types"
import { ENVIRONMENT_STRUCTURE_TEMPLATES } from "@modules/environment/environment-structure-registry"
import type { EnvironmentWorldGenerationConfig } from "@modules/environment/environment-world-generation.types"
import { terrainHash } from "@modules/terrain"
import {
  VOXEL_BLOCK,
  type VoxelBlockId,
  type VoxelCellCoord,
  type VoxelTileCoord,
} from "@modules/voxel"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"

function pickStructureTemplateId(
  config: EnvironmentWorldGenerationConfig,
  biome: EnvironmentBiomeDefinition,
  tileX: number,
  tileZ: number
): string | null {
  const density = config.generationDensity
  const hash = (salt: number) =>
    (terrainHash(config.seed + salt, tileX, tileZ) % 10_000) / 10_000
  const v = biome.vegetation
  const s = biome.structures

  if (biome.id === "jungle" && hash(71) < v.treeDensity * density) {
    return "tree-palm"
  }
  if (hash(72) < v.treeDensity * density) return "tree-tall-oak"
  if (hash(73) < v.treeDensity * 0.55 * density) return "tree-short"
  if (hash(74) < v.bushDensity * density) return "bush-small"
  if (hash(75) < v.flowerDensity * density) return "flower-patch"
  if (hash(76) < s.fallenTreeDensity * density) return "fallen-tree"
  if (hash(77) < s.boulderDensity * density) return "boulder-large"
  if (hash(78) < s.rockDensity * density) return "rock-small"
  if (biome.id === "caves" && hash(79) < 0.35 * density) return "stalagmite"
  if (
    biome.id === "dungeons" &&
    hash(80) < s.naturalObstacleDensity * density
  ) {
    return "dungeon-pillar"
  }
  return null
}

export function environmentPlaceStructuresAtTile(
  volume: WorldVoxelVolume,
  config: EnvironmentWorldGenerationConfig,
  biome: EnvironmentBiomeDefinition,
  tile: VoxelTileCoord,
  surfaceBlockId: VoxelBlockId,
  topCellY: number
): number {
  const templateId = pickStructureTemplateId(
    config,
    biome,
    tile.tileX,
    tile.tileZ
  )
  if (!templateId) return 0
  const template = ENVIRONMENT_STRUCTURE_TEMPLATES.find(
    (entry) => entry.id === templateId
  )
  if (!template) return 0
  if (!template.placement.allowedSurfaceBlocks.includes(surfaceBlockId)) {
    return 0
  }

  let placed = 0
  const originY = WORLD_FLOOR_CELL_Y + topCellY - 1
  for (const cell of template.cells) {
    const coord: VoxelCellCoord = {
      cellX: tile.tileX + cell.dx,
      cellY: originY + cell.dy,
      cellZ: tile.tileZ + cell.dz,
    }
    if (volume.getBlockId(coord) === VOXEL_BLOCK.AIR) {
      volume.placeBlock(coord, cell.blockId)
      placed += 1
    }
  }
  return placed
}
