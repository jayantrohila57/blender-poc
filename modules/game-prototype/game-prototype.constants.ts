import type { EnvironmentWorldGenerationConfig } from "@modules/environment/environment-world-generation.types"
import type { GamePrototypeRuntimeConfig } from "@modules/game-prototype/game-prototype.types"

export const GAME_PROTOTYPE_INTEGRATION_WORLD_CONFIG: EnvironmentWorldGenerationConfig =
  {
    seed: 42001,
    widthTiles: 100,
    depthTiles: 100,
    terrainRoughness: 0.85,
    generationDensity: 0.9,
    composition: {
      primaryBiomeId: "forest",
      regions: [
        {
          biomeId: "valleys",
          centerTileX: -18,
          centerTileZ: 22,
          radiusTiles: 24,
          transitionTiles: 10,
        },
        {
          biomeId: "mountains",
          centerTileX: 30,
          centerTileZ: -20,
          radiusTiles: 22,
          transitionTiles: 8,
        },
      ],
    },
  }

export const GAME_PROTOTYPE_DEFAULT_CONFIG: GamePrototypeRuntimeConfig = {
  world: {
    generation: GAME_PROTOTYPE_INTEGRATION_WORLD_CONFIG,
    preferredSpawnTile: { tileX: -18, tileZ: 22 },
    destinationTile: { tileX: 38, tileZ: 38 },
  },
  player: {
    movementSpeedFactor: 1,
  },
  showGrid: true,
}

export const GAME_PROTOTYPE_CAPABILITIES = [
  "interaction-break",
  "interaction-place",
  "interaction-use",
  "interaction-push",
  "gameplay-objectives",
  "gameplay-checkpoints",
  "gameplay-collectibles",
] as const
