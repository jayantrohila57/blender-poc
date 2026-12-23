export { EnvironmentGameTokensProvider } from "@modules/environment/components/environment-game-tokens-provider"
export { EnvironmentLabShell } from "@modules/environment/components/environment-lab-shell"
export type {
  EnvironmentComposeInput,
  EnvironmentModifierId,
  EnvironmentProfileId,
  GameEnvironmentTokens,
} from "@modules/environment/environment.types"
export type {
  EnvironmentBiomeDefinition,
  EnvironmentBiomeStructures,
  EnvironmentBiomeSurfaceMaterials,
  EnvironmentBiomeTerrainCharacteristics,
  EnvironmentBiomeVegetation,
  EnvironmentBiomeWaterDistribution,
} from "@modules/environment/environment-biome.types"
export type { EnvironmentBiomeId } from "@modules/environment/environment-biome-id.types"
export {
  ENVIRONMENT_BIOME_BY_ID,
  ENVIRONMENT_BIOME_IDS,
  environmentGetBiomeDefinition,
} from "@modules/environment/environment-biome-registry"
export { ENVIRONMENT_DAYTIME_DEFAULT } from "@modules/environment/environment-daytime-default.constants"
export {
  ENVIRONMENT_DECORATION_REGISTRY,
  type EnvironmentDecorationKind,
  type EnvironmentDecorationPlacement,
} from "@modules/environment/environment-decoration-registry"
export { ENVIRONMENT_GAME_CSS_VAR } from "@modules/environment/environment-game-css.constants"
export type {
  EnvironmentLightingConfiguration,
  ResolvedEnvironmentLighting,
} from "@modules/environment/environment-lighting.types"
export { ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT } from "@modules/environment/environment-lighting-default.constants"
export type { EnvironmentSerializedMetadata } from "@modules/environment/environment-metadata.types"
export type { EnvironmentExposureProperties } from "@modules/environment/environment-properties.types"
export type {
  EnvironmentStructureCell,
  EnvironmentStructureKind,
  EnvironmentStructurePlacementRule,
  EnvironmentStructureTemplate,
} from "@modules/environment/environment-structure.types"
export {
  ENVIRONMENT_STRUCTURE_TEMPLATES,
  environmentGetStructureTemplate,
} from "@modules/environment/environment-structure-registry"
export type {
  EnvironmentBiomeRegion,
  EnvironmentGenerationDiagnostics,
  EnvironmentGenerationProgress,
  EnvironmentGenerationResult,
  EnvironmentWorldComposition,
  EnvironmentWorldGenerationConfig,
  EnvironmentWorldSizePresetId,
} from "@modules/environment/environment-world-generation.types"
export {
  ENVIRONMENT_DEFAULT_GENERATION_CONFIG,
  ENVIRONMENT_MIXED_BIOME_DEMO_CONFIG,
  ENVIRONMENT_WORLD_SIZE_PRESETS,
  environmentCreateBiomeDemoConfig,
} from "@modules/environment/environment-world-presets.constants"
export { environmentApplyGameCssVars } from "@modules/environment/utils/environment-apply-game-css-vars"
export { environmentBoundsFromConfig } from "@modules/environment/utils/environment-bounds-from-config"
export { environmentResolveActiveTokens } from "@modules/environment/utils/environment-compose-profile"
export {
  environmentGenerateVolumeIncremental,
  environmentGenerateVolumeSync,
} from "@modules/environment/utils/environment-generate-volume"
export {
  type EnvironmentLightShaft,
  environmentGetLevelAtmosphere,
  environmentSetLevelBiome,
  useEnvironmentLevelBiome,
} from "@modules/environment/utils/environment-level-atmosphere"
export {
  type EnvironmentLoadSessionResult,
  environmentLoadSessionAsync,
  environmentLoadSessionSync,
} from "@modules/environment/utils/environment-load-session"
export { environmentReadGameTokensFromDocument } from "@modules/environment/utils/environment-read-game-tokens"
export { environmentResolveLighting } from "@modules/environment/utils/environment-resolve-lighting"
export { environmentSampleBiomeId } from "@modules/environment/utils/environment-sample-biome"
export {
  environmentParseMetadata,
  environmentSerializeMetadata,
} from "@modules/environment/utils/environment-serialize-metadata"
export { environmentValidateLightingConfiguration } from "@modules/environment/utils/environment-validate-lighting-config"
export {
  type EnvironmentSpawnValidation,
  environmentFindValidSpawnTile,
} from "@modules/environment/utils/environment-validate-spawn"
