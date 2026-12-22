import type { VoxelBlockId, VoxelMaterialId } from "@modules/voxel"

export type ShowcaseLightingId = "morning" | "daylight" | "evening" | "night"

export type ShowcaseWeatherId = "clear"

export type ShowcaseCameraId = "isometric" | "top" | "front" | "side"

export type ShowcaseGridSize = 7 | 10 | 14 | 20

export type ShowcaseModeId =
  | "individual"
  | "surface"
  | "terrain"
  | "environment"
  | "structure"
  | "water-body"
  | "flow"
  | "usage"
  | "states"
  | "placement"
  | "conditions"
  | "cluster"

export type ShowcaseVariantId = string

export type ShowcaseScenePresetId =
  | "single"
  | "cluster"
  | "flat"
  | "patch"
  | "mixed"
  | "stepped"
  | "hill"
  | "wall"
  | "platform"
  | "bridge"
  | "riverbank"
  | "forest"
  | "rocky"
  | "cave"
  | "horizontal"
  | "vertical"
  | "shallow"
  | "deep"
  | "pond"
  | "river"
  | "lake"
  | "current"
  | "waterfall"
  | "frozen-lake"
  | "snow-terrain"
  | "frozen-surface"
  | "default"
  | "usage-context"
  | "sparse"
  | "dense"
  | "ground"
  | "indoor"
  | "outdoor"

export type ShowcaseModeDefinition = Readonly<{
  id: ShowcaseModeId
  label: string
  description?: string
  variants: readonly ShowcaseVariantDefinition[]
}>

export type ShowcaseVariantDefinition = Readonly<{
  id: ShowcaseVariantId
  label: string
  description?: string
  scenePresetId: ShowcaseScenePresetId
}>

export type ShowcaseConditionsDefinition = Readonly<{
  lighting: readonly ShowcaseLightingId[]
  weather: readonly ShowcaseWeatherId[]
  cameras: readonly ShowcaseCameraId[]
  gridSizes: readonly ShowcaseGridSize[]
  showGrid: boolean
  previewOpacity: boolean
}>

export type ShowcaseAssetTarget = Readonly<
  | { kind: "material"; materialId: VoxelMaterialId }
  | { kind: "block"; blockId: VoxelBlockId }
>

export type ShowcaseDefinition = Readonly<{
  assetId: string
  target: ShowcaseAssetTarget
  defaultMode: ShowcaseModeId
  modes: readonly ShowcaseModeDefinition[]
  conditions: ShowcaseConditionsDefinition
}>

export type ShowcasePreviewConfiguration = Readonly<{
  camera: ShowcaseCameraId
  lighting: ShowcaseLightingId
  weather: ShowcaseWeatherId
  gridSize: ShowcaseGridSize
  showGrid: boolean
  previewOpacity: number
}>

export type ShowcaseSelection = Readonly<{
  mode: ShowcaseModeId
  variant: ShowcaseVariantId
  configuration: ShowcasePreviewConfiguration
}>

export type ShowcaseSceneBuildInput = Readonly<{
  definition: ShowcaseDefinition
  mode: ShowcaseModeId
  variant: ShowcaseVariantId
  gridSize: ShowcaseGridSize
}>

export type ShowcaseSceneBounds = Readonly<{
  minCellX: number
  minCellY: number
  minCellZ: number
  maxCellX: number
  maxCellY: number
  maxCellZ: number
  centerX: number
  centerY: number
  centerZ: number
  spanX: number
  spanY: number
  spanZ: number
}>

export type ShowcaseStatisticRow = Readonly<{
  id: string
  label: string
  value: string
}>

export type ShowcaseSceneStatistics = Readonly<{
  rows: readonly ShowcaseStatisticRow[]
  diagnostics?: readonly ShowcaseStatisticRow[]
}>

export type ShowcaseRenderDiagnostics = Readonly<{
  drawCallCount: number
  visibleCellCount: number
  meshMs: number
  triangleCount: number
}>
