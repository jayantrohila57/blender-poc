import type { ComponentType, ReactNode } from "react"

export type AssetCatalogueCategoryId =
  | "blocks-materials"
  | "terrain-environments"
  | "vegetation-structures"
  | "entities"
  | "abilities-elemental"
  | "vfx-particles"
  | "animations"
  | "lighting-weather"
  | "textures-audio"
  | "ui-components"

export type AssetCatalogueEntry = Readonly<{
  id: string
  category: AssetCatalogueCategoryId
  title: string
  description: string
  tags?: readonly string[]
  variants?: readonly AssetCatalogueVariant[]
  /** Optional configurable props surfaced in the Library preview. */
  properties?: readonly AssetCatalogueProperty[]
  Preview?: ComponentType<AssetCataloguePreviewProps>
  documentation?: ReactNode
}>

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

export type AssetCataloguePreviewProps = Readonly<{
  variantId?: string
  values: Readonly<Record<string, boolean | number | string>>
}>
