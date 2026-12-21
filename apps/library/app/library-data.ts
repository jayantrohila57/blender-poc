import {
  ASSET_CATALOGUE_CATEGORIES,
  ASSET_CATALOGUE_ENTRIES,
  type AssetCatalogueCategoryId,
  type AssetCatalogueEntry,
} from "@assets/catalogue"

export function libraryCategory(entry: AssetCatalogueEntry): string {
  if (entry.id.startsWith("block:")) return "blocks"
  if (entry.id.startsWith("material:")) return "materials"
  return entry.category
}

export const libraryCategories = [
  {
    id: "blocks",
    label: "Blocks",
    description: "Voxel blocks available in Cube.",
    group: "World",
  },
  {
    id: "materials",
    label: "Materials",
    description: "Voxel surface materials.",
    group: "World",
  },
  ...(Object.keys(ASSET_CATALOGUE_CATEGORIES) as AssetCatalogueCategoryId[])
    .filter((id) => id !== "blocks-materials")
    .map((id) => ({
      id,
      ...ASSET_CATALOGUE_CATEGORIES[id],
      label:
        id === "ui-components"
          ? "UI components"
          : ASSET_CATALOGUE_CATEGORIES[id].label,
      group:
        id === "ui-components"
          ? "Design System"
          : ["entities", "abilities-elemental"].includes(id)
            ? "Gameplay"
            : ["terrain-environments", "vegetation-structures"].includes(id)
              ? "World"
              : "Visuals & Audio",
    })),
]
  .map((category) => ({
    ...category,
    entries: ASSET_CATALOGUE_ENTRIES.filter(
      (entry) => libraryCategory(entry) === category.id
    ),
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
