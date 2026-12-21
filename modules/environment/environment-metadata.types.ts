import type { EnvironmentBiomeId } from "@modules/environment/environment-biome-id.types"
import type { EnvironmentExposureProperties } from "@modules/environment/environment-properties.types"
import type { EnvironmentWorldGenerationConfig } from "@modules/environment/environment-world-generation.types"

export type EnvironmentSerializedMetadata = Readonly<{
  schemaVersion: 1
  config: EnvironmentWorldGenerationConfig
  dominantBiomeId: EnvironmentBiomeId
  exposure: EnvironmentExposureProperties
  generatedAtIso: string
}>
