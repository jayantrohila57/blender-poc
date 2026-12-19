import type { ComponentType, ReactNode } from "react"

/** Library sidebar navigation group (LIB.01). */
export type LibraryNavGroupId =
  "world-assets" | "game-assets" | "presentation" | "design-system"

/** Route slug for category catalogue pages (`/c/[category]`). */
export type LibraryCategorySlug =
  | "blocks"
  | "materials"
  | "terrain"
  | "vegetation"
  | "structures"
  | "environments"
  | "player"
  | "entities"
  | "abilities"
  | "elemental-effects"
  | "animations"
  | "particles"
  | "lighting"
  | "weather"
  | "textures"
  | "audio"
  | "design-tokens"
  | "ui-components"
  | "features"
  | "layouts"
  | "game-hud"

/** @deprecated Use `LibraryCategorySlug` — kept for legacy exports. */
export type AssetCatalogueCategoryId = LibraryCategorySlug

export type AssetPreviewRenderer =
  | "voxel-block"
  | "voxel-material"
  | "react-component"
  | "terrain-mesh"
  | "entity-mesh"
  | "animation-clip"
  | "environment-preset"
  | "ability-vfx"
  | "unimplemented"

export type AssetVoxelBlockRef = Readonly<{
  kind: "voxel-block"
  blockId: string
}>

export type AssetVoxelMaterialRef = Readonly<{
  kind: "voxel-material"
  materialId: string
}>

export type AssetUiFeatureRef = Readonly<{
  kind: "ui-feature"
  featureId: string
}>

export type AssetProductionRef =
  AssetVoxelBlockRef | AssetVoxelMaterialRef | AssetUiFeatureRef

export type AssetCatalogueVariant = Readonly<{
  id: string
  label: string
  description?: string
}>

export type AssetCatalogueProperty = Readonly<{
  id: string
  label: string
  type: "boolean" | "number" | "select" | "color"
  defaultValue: boolean | number | string
  options?: readonly { value: string; label: string }[]
  min?: number
  max?: number
  step?: number
}>

/** Serializable voxel appearance for previews (derived from `modules/voxel`, not duplicated). */
export type AssetVoxelPreviewSpec = Readonly<{
  color: string
  opacity: number
  footprintMeters: number
  centerHeightMeters: number
}>

export type AssetCataloguePreviewProps = Readonly<{
  variantId?: string
  values: Readonly<Record<string, boolean | number | string>>
  interactive?: boolean
  compact?: boolean
}>

export type AssetCatalogueEntry = Readonly<{
  id: string
  category: LibraryCategorySlug
  title: string
  description: string
  tags?: readonly string[]
  previewRenderer: AssetPreviewRenderer
  productionRef: AssetProductionRef
  voxelPreview?: AssetVoxelPreviewSpec
  variants?: readonly AssetCatalogueVariant[]
  properties?: readonly AssetCatalogueProperty[]
  /** Live React preview for UI catalogue entries. */
  Preview?: ComponentType<AssetCataloguePreviewProps>
  documentation?: ReactNode
  usage?: string
}>

export type LibraryNavCategoryDefinition = Readonly<{
  slug: LibraryCategorySlug
  label: string
  group: LibraryNavGroupId
  description: string
}>

export type LibraryNavGroupDefinition = Readonly<{
  id: LibraryNavGroupId
  label: string
}>
