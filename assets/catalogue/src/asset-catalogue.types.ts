import type { ComponentType, ReactNode } from "react"

export type AssetCatalogueGroup =
  "World" | "Gameplay" | "Presentation" | "Design System"

export type AssetCatalogueCategoryId =
  | "blocks"
  | "construction-blocks"
  | "fluid-blocks"
  | "nature-blocks"
  | "gameplay-objects"
  | "materials"
  | "terrain-environments"
  | "vegetation-structures"
  | "world-metrics"
  | "world-sizes"
  | "player-attributes"
  | "player-movement"
  | "abilities-elemental"
  | "elements"
  | "status-effects"
  | "ability-compositions"
  | "levels"
  | "lighting-weather"
  | "ui-components"

export type AssetCatalogueEntry = Readonly<{
  id: string
  category: AssetCatalogueCategoryId
  title: string
  description: string
  tags?: readonly string[]
  /** Read-only production definition, not runtime state or preview geometry. */
  definition?: Readonly<{ source: string; values: object }>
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
