import type { EnvironmentBiomeId } from "@modules/environment/environment-biome-id.types"
import type { WorldPlayableTileBounds } from "@modules/world"

export type EnvironmentWorldSizePresetId =
  | "small-48"
  | "medium-128"
  | "large-500"
  | "xlarge-1000"

export type EnvironmentBiomeRegion = Readonly<{
  biomeId: EnvironmentBiomeId
  centerTileX: number
  centerTileZ: number
  radiusTiles: number
  /** Soft blend distance in tiles at region edge. */
  transitionTiles: number
}>

export type EnvironmentWorldComposition = Readonly<{
  /** Primary biome when `regions` is empty. */
  primaryBiomeId: EnvironmentBiomeId
  regions: readonly EnvironmentBiomeRegion[]
}>

export type EnvironmentWorldGenerationConfig = Readonly<{
  seed: number
  widthTiles: number
  depthTiles: number
  /** Multiplier on biome roughness and amplitude. */
  terrainRoughness: number
  /** Multiplier on vegetation and structure densities. */
  generationDensity: number
  composition: EnvironmentWorldComposition
}>

export type EnvironmentGenerationProgress = Readonly<{
  tilesTotal: number
  tilesCompleted: number
  chunksTotal: number
  chunksCompleted: number
  elapsedMs: number
}>

export type EnvironmentGenerationDiagnostics = Readonly<{
  seed: number
  bounds: WorldPlayableTileBounds
  tilesGenerated: number
  structuresPlaced: number
  waterCellsPlaced: number
  durationMs: number
  blockCounts: Readonly<Record<string, number>>
}>

export type EnvironmentGenerationResult = Readonly<{
  diagnostics: EnvironmentGenerationDiagnostics
}>