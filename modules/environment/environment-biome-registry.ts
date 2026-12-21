import type { EnvironmentBiomeDefinition } from "@modules/environment/environment-biome.types"
import type { EnvironmentBiomeId } from "@modules/environment/environment-biome-id.types"
import { VOXEL_BLOCK } from "@modules/voxel"

const EXPOSURE_TEMPERATE = {
  temperature: 0.5,
  humidity: 0.5,
  wind: 0.35,
  precipitation: 0.35,
  dayNightCycleId: "standard" as const,
  weatherProfileId: "clear" as const,
}

type EnvironmentBiomeOverrides = Readonly<{
  terrain?: Partial<EnvironmentBiomeDefinition["terrain"]>
  surface?: Partial<EnvironmentBiomeDefinition["surface"]>
  vegetation?: Partial<EnvironmentBiomeDefinition["vegetation"]>
  water?: Partial<EnvironmentBiomeDefinition["water"]>
  structures?: Partial<EnvironmentBiomeDefinition["structures"]>
  exposure?: Partial<EnvironmentBiomeDefinition["exposure"]>
}>

function biome(
  id: EnvironmentBiomeId,
  label: string,
  overrides: EnvironmentBiomeOverrides = {}
): EnvironmentBiomeDefinition {
  const defaults: Omit<EnvironmentBiomeDefinition, "id" | "label"> = {
    terrain: {
      baseHeightCells: 1,
      amplitudeCells: 4,
      frequency: 0.07,
      roughness: 0.45,
      elevationMinCells: 1,
      elevationMaxCells: 12,
      cliffBias: 0.25,
      caveDensity: 0.05,
    },
    surface: {
      primary: VOXEL_BLOCK.GRASS,
      secondary: VOXEL_BLOCK.DIRT,
      subsurface: VOXEL_BLOCK.DIRT,
      bedrock: VOXEL_BLOCK.STONE,
    },
    vegetation: {
      density: 0.4,
      treeDensity: 0.12,
      bushDensity: 0.08,
      flowerDensity: 0.05,
    },
    water: {
      waterLevelCells: null,
      riverDensity: 0.1,
      lakeDensity: 0.05,
      swampCoverage: 0,
      waterfallDensity: 0.02,
      currentStrength: null,
    },
    structures: {
      rockDensity: 0.06,
      boulderDensity: 0.03,
      fallenTreeDensity: 0.04,
      naturalObstacleDensity: 0.02,
    },
    exposure: EXPOSURE_TEMPERATE,
  }
  return {
    id,
    label,
    terrain: { ...defaults.terrain, ...overrides.terrain },
    surface: { ...defaults.surface, ...overrides.surface },
    vegetation: { ...defaults.vegetation, ...overrides.vegetation },
    water: { ...defaults.water, ...overrides.water },
    structures: { ...defaults.structures, ...overrides.structures },
    exposure: { ...defaults.exposure, ...overrides.exposure },
  }
}

export const ENVIRONMENT_BIOME_BY_ID: Record<
  EnvironmentBiomeId,
  EnvironmentBiomeDefinition
> = {
  forest: biome("forest", "Forest", {
    terrain: {
      baseHeightCells: 1,
      amplitudeCells: 3,
      frequency: 0.065,
      roughness: 0.35,
      elevationMinCells: 1,
      elevationMaxCells: 8,
      cliffBias: 0.15,
      caveDensity: 0.03,
    },
    vegetation: {
      density: 0.85,
      treeDensity: 0.22,
      bushDensity: 0.14,
      flowerDensity: 0.08,
    },
    water: { riverDensity: 0.12, lakeDensity: 0.06, swampCoverage: 0.02 },
  }),
  jungle: biome("jungle", "Jungle", {
    terrain: {
      amplitudeCells: 4,
      frequency: 0.08,
      roughness: 0.55,
      elevationMinCells: 1,
      elevationMaxCells: 10,
      cliffBias: 0.2,
      caveDensity: 0.08,
    },
    surface: {
      primary: VOXEL_BLOCK.GRASS,
      secondary: VOXEL_BLOCK.MUD,
      subsurface: VOXEL_BLOCK.DIRT,
      bedrock: VOXEL_BLOCK.STONE,
    },
    vegetation: {
      density: 0.95,
      treeDensity: 0.28,
      bushDensity: 0.22,
      flowerDensity: 0.12,
    },
    water: {
      waterLevelCells: 0,
      riverDensity: 0.25,
      lakeDensity: 0.08,
      swampCoverage: 0.15,
      currentStrength: 0.15,
    },
    exposure: {
      ...EXPOSURE_TEMPERATE,
      temperature: 0.72,
      humidity: 0.88,
      precipitation: 0.7,
      weatherProfileId: "storm",
    },
  }),
  mountains: biome("mountains", "Mountains", {
    terrain: {
      baseHeightCells: 2,
      amplitudeCells: 10,
      frequency: 0.04,
      roughness: 0.75,
      elevationMinCells: 2,
      elevationMaxCells: 18,
      cliffBias: 0.7,
      caveDensity: 0.12,
    },
    surface: {
      primary: VOXEL_BLOCK.STONE,
      secondary: VOXEL_BLOCK.STONE,
      subsurface: VOXEL_BLOCK.STONE,
      bedrock: VOXEL_BLOCK.BEDROCK,
    },
    vegetation: {
      density: 0.15,
      treeDensity: 0.02,
      bushDensity: 0.01,
      flowerDensity: 0.01,
    },
    water: {
      riverDensity: 0.18,
      lakeDensity: 0.04,
      waterfallDensity: 0.12,
    },
    structures: {
      rockDensity: 0.18,
      boulderDensity: 0.12,
      fallenTreeDensity: 0.01,
      naturalObstacleDensity: 0.08,
    },
    exposure: {
      ...EXPOSURE_TEMPERATE,
      temperature: 0.32,
      wind: 0.7,
      precipitation: 0.45,
      weatherProfileId: "overcast",
    },
  }),
  valleys: biome("valleys", "Valleys", {
    terrain: {
      amplitudeCells: 5,
      frequency: 0.06,
      roughness: 0.4,
      elevationMinCells: 1,
      elevationMaxCells: 9,
      cliffBias: 0.35,
      caveDensity: 0.06,
    },
    water: {
      waterLevelCells: 1,
      riverDensity: 0.22,
      lakeDensity: 0.14,
      swampCoverage: 0.05,
    },
    vegetation: {
      density: 0.65,
      treeDensity: 0.1,
      bushDensity: 0.1,
      flowerDensity: 0.1,
    },
  }),
  desert: biome("desert", "Desert", {
    terrain: {
      amplitudeCells: 3,
      frequency: 0.05,
      roughness: 0.3,
      elevationMinCells: 1,
      elevationMaxCells: 7,
      cliffBias: 0.45,
      caveDensity: 0.15,
    },
    surface: {
      primary: VOXEL_BLOCK.SAND,
      secondary: VOXEL_BLOCK.SAND,
      subsurface: VOXEL_BLOCK.SAND,
      bedrock: VOXEL_BLOCK.STONE,
    },
    vegetation: {
      density: 0.08,
      treeDensity: 0.01,
      bushDensity: 0.02,
      flowerDensity: 0.01,
    },
    water: { riverDensity: 0.02, lakeDensity: 0.01, swampCoverage: 0 },
    structures: { rockDensity: 0.1, boulderDensity: 0.08 },
    exposure: {
      ...EXPOSURE_TEMPERATE,
      temperature: 0.92,
      humidity: 0.08,
      precipitation: 0.02,
      weatherProfileId: "clear",
    },
  }),
  snowlands: biome("snowlands", "Snowlands", {
    terrain: {
      baseHeightCells: 1,
      amplitudeCells: 5,
      frequency: 0.045,
      roughness: 0.5,
      elevationMinCells: 1,
      elevationMaxCells: 11,
      cliffBias: 0.4,
      caveDensity: 0.05,
    },
    surface: {
      primary: VOXEL_BLOCK.ICE,
      secondary: VOXEL_BLOCK.ICE,
      subsurface: VOXEL_BLOCK.DIRT,
      bedrock: VOXEL_BLOCK.STONE,
    },
    vegetation: {
      density: 0.12,
      treeDensity: 0.04,
      bushDensity: 0.02,
      flowerDensity: 0,
    },
    water: { waterLevelCells: null, lakeDensity: 0.03 },
    exposure: {
      ...EXPOSURE_TEMPERATE,
      temperature: 0.12,
      humidity: 0.4,
      wind: 0.55,
      precipitation: 0.55,
      weatherProfileId: "snow",
    },
  }),
  swamps: biome("swamps", "Swamps", {
    terrain: {
      amplitudeCells: 2,
      frequency: 0.07,
      roughness: 0.25,
      elevationMinCells: 1,
      elevationMaxCells: 5,
      cliffBias: 0.1,
      caveDensity: 0.04,
    },
    surface: {
      primary: VOXEL_BLOCK.MUD,
      secondary: VOXEL_BLOCK.DIRT,
      subsurface: VOXEL_BLOCK.DIRT,
      bedrock: VOXEL_BLOCK.STONE,
    },
    vegetation: {
      density: 0.7,
      treeDensity: 0.15,
      bushDensity: 0.2,
      flowerDensity: 0.06,
    },
    water: {
      waterLevelCells: 1,
      riverDensity: 0.2,
      lakeDensity: 0.2,
      swampCoverage: 0.55,
      currentStrength: 0.08,
    },
    exposure: {
      ...EXPOSURE_TEMPERATE,
      temperature: 0.58,
      humidity: 0.95,
      precipitation: 0.65,
      weatherProfileId: "fog",
    },
  }),
  caves: biome("caves", "Caves", {
    terrain: {
      baseHeightCells: 2,
      amplitudeCells: 6,
      frequency: 0.055,
      roughness: 0.65,
      elevationMinCells: 1,
      elevationMaxCells: 14,
      cliffBias: 0.55,
      caveDensity: 0.75,
    },
    surface: {
      primary: VOXEL_BLOCK.STONE,
      secondary: VOXEL_BLOCK.DIRT,
      subsurface: VOXEL_BLOCK.STONE,
      bedrock: VOXEL_BLOCK.BEDROCK,
    },
    vegetation: {
      density: 0.02,
      treeDensity: 0,
      bushDensity: 0,
      flowerDensity: 0,
    },
    structures: {
      rockDensity: 0.14,
      boulderDensity: 0.1,
      fallenTreeDensity: 0,
      naturalObstacleDensity: 0.12,
    },
    exposure: {
      ...EXPOSURE_TEMPERATE,
      temperature: 0.42,
      humidity: 0.75,
      dayNightCycleId: "cave-dark",
      weatherProfileId: "fog",
    },
  }),
  dungeons: biome("dungeons", "Dungeons", {
    terrain: {
      baseHeightCells: 1,
      amplitudeCells: 2,
      frequency: 0.12,
      roughness: 0.2,
      elevationMinCells: 1,
      elevationMaxCells: 6,
      cliffBias: 0.1,
      caveDensity: 0.35,
    },
    surface: {
      primary: VOXEL_BLOCK.STONE,
      secondary: VOXEL_BLOCK.STONE,
      subsurface: VOXEL_BLOCK.STONE,
      bedrock: VOXEL_BLOCK.BEDROCK,
    },
    vegetation: {
      density: 0,
      treeDensity: 0,
      bushDensity: 0,
      flowerDensity: 0,
    },
    water: { waterLevelCells: null, riverDensity: 0, lakeDensity: 0 },
    structures: {
      rockDensity: 0.05,
      boulderDensity: 0.02,
      fallenTreeDensity: 0,
      naturalObstacleDensity: 0.25,
    },
    exposure: {
      ...EXPOSURE_TEMPERATE,
      temperature: 0.38,
      humidity: 0.6,
      dayNightCycleId: "cave-dark",
      weatherProfileId: "clear",
    },
  }),
}

export const ENVIRONMENT_BIOME_IDS = Object.keys(
  ENVIRONMENT_BIOME_BY_ID
) as EnvironmentBiomeId[]

export function environmentGetBiomeDefinition(
  biomeId: EnvironmentBiomeId
): EnvironmentBiomeDefinition {
  return ENVIRONMENT_BIOME_BY_ID[biomeId]
}
