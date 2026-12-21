import type { EnvironmentBiomeId } from "@modules/environment/environment-biome-id.types"
import type { EnvironmentExposureProperties } from "@modules/environment/environment-properties.types"
import type { VoxelBlockId } from "@modules/voxel"

export type EnvironmentBiomeTerrainCharacteristics = Readonly<{
  baseHeightCells: number
  amplitudeCells: number
  frequency: number
  roughness: number
  elevationMinCells: number
  elevationMaxCells: number
  /** Favour cliffs and ravines when > 0.5. */
  cliffBias: number
  /** Carve underground pockets and tunnels. */
  caveDensity: number
}>

export type EnvironmentBiomeSurfaceMaterials = Readonly<{
  primary: VoxelBlockId
  secondary: VoxelBlockId
  subsurface: VoxelBlockId
  bedrock: VoxelBlockId
}>

export type EnvironmentBiomeWaterDistribution = Readonly<{
  waterLevelCells: number | null
  riverDensity: number
  lakeDensity: number
  swampCoverage: number
  waterfallDensity: number
  /** Optional horizontal current strength for water blocks (world units per step). */
  currentStrength: number | null
}>

export type EnvironmentBiomeVegetation = Readonly<{
  density: number
  treeDensity: number
  bushDensity: number
  flowerDensity: number
}>

export type EnvironmentBiomeStructures = Readonly<{
  rockDensity: number
  boulderDensity: number
  fallenTreeDensity: number
  naturalObstacleDensity: number
}>

export type EnvironmentBiomeDefinition = Readonly<{
  id: EnvironmentBiomeId
  label: string
  terrain: EnvironmentBiomeTerrainCharacteristics
  surface: EnvironmentBiomeSurfaceMaterials
  vegetation: EnvironmentBiomeVegetation
  water: EnvironmentBiomeWaterDistribution
  structures: EnvironmentBiomeStructures
  exposure: EnvironmentExposureProperties
}>
