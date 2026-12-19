import { environmentGetBiomeDefinition } from "@modules/environment/environment-biome-registry"
import type { EnvironmentSerializedMetadata } from "@modules/environment/environment-metadata.types"
import type { EnvironmentWorldGenerationConfig } from "@modules/environment/environment-world-generation.types"

export function environmentSerializeMetadata(
  config: EnvironmentWorldGenerationConfig
): EnvironmentSerializedMetadata {
  const biome = environmentGetBiomeDefinition(config.composition.primaryBiomeId)
  return {
    schemaVersion: 1,
    config,
    dominantBiomeId: config.composition.primaryBiomeId,
    exposure: biome.exposure,
    generatedAtIso: new Date().toISOString(),
  }
}

export function environmentParseMetadata(
  raw: unknown
): EnvironmentSerializedMetadata | null {
  if (!raw || typeof raw !== "object") return null
  const value = raw as EnvironmentSerializedMetadata
  if (value.schemaVersion !== 1) return null
  if (!value.config || typeof value.config !== "object") return null
  return value
}
