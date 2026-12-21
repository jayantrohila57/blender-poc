import type { EnvironmentBiomeDefinition } from "@modules/environment/environment-biome.types"
import type { EnvironmentBiomeId } from "@modules/environment/environment-biome-id.types"
import { environmentGetBiomeDefinition } from "@modules/environment/environment-biome-registry"
import type { EnvironmentWorldGenerationConfig } from "@modules/environment/environment-world-generation.types"
import { terrainFbm, terrainHash } from "@modules/terrain"

function regionWeight(
  config: EnvironmentWorldGenerationConfig,
  biomeId: EnvironmentBiomeId,
  tileX: number,
  tileZ: number
): number {
  const { regions, primaryBiomeId } = config.composition
  if (regions.length === 0) {
    return biomeId === primaryBiomeId ? 1 : 0
  }

  let best = biomeId === primaryBiomeId ? 0.15 : 0
  for (const region of regions) {
    if (region.biomeId !== biomeId) continue
    const dist = Math.hypot(
      tileX - region.centerTileX,
      tileZ - region.centerTileZ
    )
    const inner = region.radiusTiles
    const outer = inner + Math.max(1, region.transitionTiles)
    if (dist >= outer) continue
    const t = dist <= inner ? 1 : 1 - (dist - inner) / (outer - inner)
    best = Math.max(best, t)
  }
  return best
}

/** Resolve dominant biome at a tile (deterministic). */
export function environmentSampleBiomeId(
  config: EnvironmentWorldGenerationConfig,
  tileX: number,
  tileZ: number
): EnvironmentBiomeId {
  const macro = terrainFbm(config.seed + 17, tileX, tileZ, 3, 0.012)
  const { regions, primaryBiomeId } = config.composition
  if (regions.length === 0) {
    return primaryBiomeId
  }

  let winner = primaryBiomeId
  let bestScore =
    regionWeight(config, primaryBiomeId, tileX, tileZ) + macro * 0.08

  for (const region of regions) {
    const weight = regionWeight(config, region.biomeId, tileX, tileZ)
    const jitter = (terrainHash(config.seed, tileX, tileZ) % 1000) / 10_000
    const score = weight + jitter
    if (score > bestScore) {
      bestScore = score
      winner = region.biomeId
    }
  }
  return winner
}

export function environmentSampleBiomeDefinition(
  config: EnvironmentWorldGenerationConfig,
  tileX: number,
  tileZ: number
): EnvironmentBiomeDefinition {
  return environmentGetBiomeDefinition(
    environmentSampleBiomeId(config, tileX, tileZ)
  )
}
