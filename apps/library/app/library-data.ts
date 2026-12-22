import {
  ASSET_CATALOGUE_CATEGORIES,
  type AssetCatalogueCategoryId,
  type AssetCatalogueEntry,
} from "@assets/catalogue"
import { GAME_LIBRARY_ENTRIES } from "@assets/registry"

export function libraryCategory(
  entry: AssetCatalogueEntry
): AssetCatalogueCategoryId {
  return entry.category
}

export const libraryCategories = (
  Object.keys(ASSET_CATALOGUE_CATEGORIES) as AssetCatalogueCategoryId[]
)
  .map((id) => ({
    id,
    ...ASSET_CATALOGUE_CATEGORIES[id],
    entries: GAME_LIBRARY_ENTRIES.filter((entry) => entry.category === id),
  }))
  .filter((category) => category.entries.length > 0)

export function libraryMatches(entry: AssetCatalogueEntry, query: string) {
  const category = libraryCategories.find(
    (item) => item.id === libraryCategory(entry)
  )
  const text = [
    entry.title,
    entry.id,
    entry.description,
    category?.label,
    ...(entry.tags ?? []),
    ...(entry.variants?.map((variant) => variant.label) ?? []),
  ]
    .join(" ")
    .toLowerCase()
  return text.includes(query.trim().toLowerCase())
}

export function assetHref(id: string, from?: string) {
  return `/assets/${encodeURIComponent(id)}${from ? `?from=${encodeURIComponent(from)}` : ""}`
}
