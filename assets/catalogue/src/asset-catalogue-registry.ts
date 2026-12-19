import type {
  AssetCatalogueCategoryId,
  AssetCatalogueEntry,
  LibraryCategorySlug,
} from "./asset-catalogue.types"
import { ASSET_LIBRARY_FEATURE_ENTRIES } from "./asset-library-catalogue"
import { ASSET_VOXEL_ENTRIES } from "./asset-voxel-registry"
import { libraryCategoryBySlug } from "./library-nav"

export { ASSET_LIBRARY_FEATURE_ENTRIES } from "./asset-library-catalogue"
export {
  ASSET_VOXEL_BLOCK_ENTRIES,
  ASSET_VOXEL_ENTRIES,
  ASSET_VOXEL_MATERIAL_ENTRIES,
} from "./asset-voxel-registry"
export {
  LIBRARY_NAV_CATEGORIES,
  LIBRARY_NAV_GROUPS,
  libraryCategoriesInGroup,
  libraryCategoryBySlug,
} from "./library-nav"

export const ASSET_CATALOGUE_ENTRIES: readonly AssetCatalogueEntry[] = [
  ...ASSET_VOXEL_ENTRIES,
  ...ASSET_LIBRARY_FEATURE_ENTRIES,
]

/** @deprecated Use `ASSET_VOXEL_ENTRIES`. */
export const ASSET_PRODUCTION_ENTRIES = ASSET_VOXEL_ENTRIES

export function assetCatalogueEntryById(
  id: string
): AssetCatalogueEntry | undefined {
  const decoded = decodeURIComponent(id)
  return ASSET_CATALOGUE_ENTRIES.find(
    (entry) => entry.id === id || entry.id === decoded
  )
}

export function assetCatalogueEntriesByCategory(
  category: AssetCatalogueCategoryId
): readonly AssetCatalogueEntry[] {
  return ASSET_CATALOGUE_ENTRIES.filter((entry) => entry.category === category)
}

export function assetCatalogueCategoryLabel(
  category: LibraryCategorySlug
): string {
  return libraryCategoryBySlug(category)?.label ?? category
}

export function libraryCategoriesWithAssets(): readonly LibraryCategorySlug[] {
  const seen = new Set<LibraryCategorySlug>()
  for (const entry of ASSET_CATALOGUE_ENTRIES) {
    seen.add(entry.category)
  }
  return [...seen]
}

export function assetCatalogueSearch(
  query: string,
  options?: Readonly<{ category?: LibraryCategorySlug }>
): readonly AssetCatalogueEntry[] {
  const needle = query.trim().toLowerCase()
  let list = ASSET_CATALOGUE_ENTRIES
  if (options?.category) {
    list = list.filter((entry) => entry.category === options.category)
  }
  if (!needle) return list
  return list.filter(
    (entry) =>
      entry.title.toLowerCase().includes(needle) ||
      entry.id.toLowerCase().includes(needle) ||
      entry.description.toLowerCase().includes(needle) ||
      (entry.tags?.some((tag) => tag.toLowerCase().includes(needle)) ?? false)
  )
}

/** @deprecated Use `libraryCategoryBySlug` and `libraryCategoriesWithAssets`. */
export const ASSET_CATALOGUE_CATEGORIES = Object.fromEntries(
  libraryCategoriesWithAssets().map((slug) => {
    const meta = libraryCategoryBySlug(slug)
    return [
      slug,
      { label: meta?.label ?? slug, description: meta?.description ?? "" },
    ]
  })
) as Record<AssetCatalogueCategoryId, { label: string; description: string }>
