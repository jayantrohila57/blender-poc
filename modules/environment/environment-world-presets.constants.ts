import type { EnvironmentBiomeId } from "@modules/environment/environment-biome-id.types"
import type {
  EnvironmentWorldGenerationConfig,
  EnvironmentWorldSizePresetId,
} from "@modules/environment/environment-world-generation.types"

export const ENVIRONMENT_WORLD_SIZE_PRESETS: Record<
  EnvironmentWorldSizePresetId,
  Readonly<{ label: string; widthTiles: number; depthTiles: number }>
> = {
  "small-48": { label: "48 × 48 m", widthTiles: 48, depthTiles: 48 },
  "medium-128": { label: "128 × 128 m", widthTiles: 128, depthTiles: 128 },
  "large-500": { label: "500 × 500 m", widthTiles: 500, depthTiles: 500 },
  "xlarge-1000": { label: "1 × 1 km", widthTiles: 1000, depthTiles: 1000 },
}

export const ENVIRONMENT_DEFAULT_GENERATION_CONFIG: EnvironmentWorldGenerationConfig =
  {
    seed: 42,
    widthTiles: 48,
    depthTiles: 48,
    terrainRoughness: 1,
    generationDensity: 1,
    composition: {
      primaryBiomeId: "forest",
      regions: [],
    },
  }

export function environmentCreateBiomeDemoConfig(
  biomeId: EnvironmentBiomeId,
  sizePreset: EnvironmentWorldSizePresetId = "small-48",
  seed = 42
): EnvironmentWorldGenerationConfig {
  const size = ENVIRONMENT_WORLD_SIZE_PRESETS[sizePreset]
  return {
    ...ENVIRONMENT_DEFAULT_GENERATION_CONFIG,
    seed,
    widthTiles: size.widthTiles,
    depthTiles: size.depthTiles,
    composition: { primaryBiomeId: biomeId, regions: [] },
  }
}

export const ENVIRONMENT_MIXED_BIOME_DEMO_CONFIG: EnvironmentWorldGenerationConfig =
  {
    seed: 128,
    widthTiles: 128,
    depthTiles: 128,
    terrainRoughness: 1,
    generationDensity: 0.9,
    composition: {
      primaryBiomeId: "forest",
      regions: [
        {
          biomeId: "mountains",
          centerTileX: 28,
          centerTileZ: -24,
          radiusTiles: 26,
          transitionTiles: 12,
        },
        {
          biomeId: "valleys",
          centerTileX: -30,
          centerTileZ: 30,
          radiusTiles: 22,
          transitionTiles: 10,
        },
        {
          biomeId: "desert",
          centerTileX: -35,
          centerTileZ: -28,
          radiusTiles: 20,
          transitionTiles: 8,
        },
      ],
    },
  }
