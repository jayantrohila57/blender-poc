import type {
  AssetCatalogueCategoryId,
  AssetCatalogueEntry,
} from "./asset-catalogue.types"
import { ASSET_LIBRARY_FEATURE_ENTRIES } from "./asset-library-catalogue"
import { ASSET_PRODUCTION_ENTRIES } from "./asset-production-registry"

export {
  ASSET_LIBRARY_CATALOGUE_CATEGORIES as ASSET_CATALOGUE_CATEGORIES,
  ASSET_LIBRARY_FEATURE_ENTRIES,
} from "./asset-library-catalogue"
export { ASSET_PRODUCTION_ENTRIES } from "./asset-production-registry"

export const ASSET_CATALOGUE_ENTRIES: readonly AssetCatalogueEntry[] = [
  ...ASSET_PRODUCTION_ENTRIES,
  ...ASSET_LIBRARY_FEATURE_ENTRIES,
]

export function assetCatalogueEntryById(
  id: string
): AssetCatalogueEntry | undefined {
  return ASSET_CATALOGUE_ENTRIES.find((entry) => entry.id === id)
}

export function assetCatalogueEntriesByCategory(
  category: AssetCatalogueCategoryId
): readonly AssetCatalogueEntry[] {
  return ASSET_CATALOGUE_ENTRIES.filter((entry) => entry.category === category)
}
