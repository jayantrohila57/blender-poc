import type { EnvironmentBiomeDefinition } from "@modules/environment/environment-biome.types"
import type { EnvironmentWorldGenerationConfig } from "@modules/environment/environment-world-generation.types"
import { terrainFbm, terrainHash, terrainValueNoise } from "@modules/terrain"
import { VOXEL_BLOCK, type VoxelBlockId } from "@modules/voxel"

export function environmentColumnHeightCells(
  config: EnvironmentWorldGenerationConfig,
  biome: EnvironmentBiomeDefinition,
  tileX: number,
  tileZ: number
): number {
  const { terrain } = biome
  const rough = config.terrainRoughness
  let n = terrainFbm(
    config.seed,
    tileX,
    tileZ,
    4,
    terrain.frequency * (0.75 + rough * 0.5)
  )

  if (biome.id === "valleys") n = 1 - n
  if (biome.id === "mountains" && n > 0.5) {
    n = 0.55 + (n - 0.5) * (1.2 + terrain.cliffBias)
  }
  if (terrain.cliffBias > 0.5 && n > 0.62) n = 0.82 + (n - 0.62) * 0.4

  const ravine = Math.abs(
    tileX * 0.14 +
      terrainValueNoise(config.seed + 9, tileZ * 0.11, tileX * 0.11) * 2.5
  )
  if (ravine < 0.28 + terrain.cliffBias * 0.15) n *= 0.35

  const amp = terrain.amplitudeCells * rough
  let cells = Math.round(terrain.baseHeightCells + n * amp)
  cells = Math.max(terrain.elevationMinCells, cells)
  cells = Math.min(terrain.elevationMaxCells, cells)
  return Math.max(1, cells)
}

export function environmentSurfaceBlockId(
  config: EnvironmentWorldGenerationConfig,
  biome: EnvironmentBiomeDefinition,
  tileX: number,
  tileZ: number,
  topCellY: number
): VoxelBlockId {
  const noise = terrainValueNoise(config.seed + 3, tileX, tileZ)
  const waterLevel = biome.water.waterLevelCells
  if (waterLevel !== null && topCellY <= waterLevel) {
    return VOXEL_BLOCK.WATER
  }
  if (
    biome.water.swampCoverage > 0.4 &&
    noise < biome.water.swampCoverage * 0.35
  ) {
    return VOXEL_BLOCK.MUD
  }
  const veg = biome.vegetation.density * config.generationDensity
  if (veg > 0.5 && noise < veg * 0.22) return VOXEL_BLOCK.LEAVES
  if (noise < veg * 0.18) return biome.surface.primary
  if (noise < veg * 0.42) return biome.surface.secondary
  if (noise < 0.78) return biome.surface.subsurface
  return biome.surface.bedrock
}

export function environmentShouldCarveCave(
  config: EnvironmentWorldGenerationConfig,
  biome: EnvironmentBiomeDefinition,
  tileX: number,
  tileZ: number,
  layer: number,
  heightCells: number
): boolean {
  if (biome.terrain.caveDensity <= 0) return false
  if (layer < 1 || layer >= heightCells - 1) return false
  const caveNoise = terrainValueNoise(config.seed + 41, tileX + layer, tileZ)
  const threshold = 1 - biome.terrain.caveDensity * 0.65
  return caveNoise > threshold
}

export function environmentIsRiverChannel(
  config: EnvironmentWorldGenerationConfig,
  biome: EnvironmentBiomeDefinition,
  tileX: number,
  tileZ: number
): boolean {
  if (biome.water.riverDensity <= 0) return false
  const ridge = Math.abs(
    tileX * 0.12 + terrainValueNoise(config.seed + 21, tileZ, tileX) * 2
  )
  return ridge < 0.32 + biome.water.riverDensity * 0.2
}

export function environmentIsLakeBasin(
  config: EnvironmentWorldGenerationConfig,
  biome: EnvironmentBiomeDefinition,
  tileX: number,
  tileZ: number
): boolean {
  if (biome.water.lakeDensity <= 0) return false
  const lake = terrainFbm(config.seed + 31, tileX, tileZ, 2, 0.05)
  return lake < 0.22 + biome.water.lakeDensity * 0.15
}

export function environmentDungeonRoomAt(
  config: EnvironmentWorldGenerationConfig,
  biome: EnvironmentBiomeDefinition,
  tileX: number,
  tileZ: number
): boolean {
  if (biome.id !== "dungeons") return false
  const cell = 8
  const gx = Math.floor(tileX / cell)
  const gz = Math.floor(tileZ / cell)
  const h = terrainHash(config.seed + 61, gx, gz) % 100
  const room = h < 22 + config.generationDensity * 18
  const lx = ((tileX % cell) + cell) % cell
  const lz = ((tileZ % cell) + cell) % cell
  const wall = lx === 0 || lz === 0 || lx === cell - 1 || lz === cell - 1
  return room && !wall
}
