import {
  ASSET_CATALOGUE_CATEGORIES,
  type AssetCatalogueCategoryId,
  type AssetCatalogueEntry,
} from "@assets/catalogue"
import { GAME_CONTENT_REGISTRY } from "@assets/registry"

const blockCategories = {
  "gameplay-objects": [
    "hazard",
    "crate",
    "switch",
    "door",
    "plate",
    "collectible",
    "checkpoint",
    "destination",
    "platform",
  ],
  "construction-blocks": ["wood", "glass"],
  "fluid-blocks": ["water", "current", "waterfall"],
  "nature-blocks": ["leaves", "flower", "torch"],
} as const

const blockCategoryById = new Map<string, string>(
  Object.entries(blockCategories).flatMap(([category, ids]) =>
    ids.map((id) => [`block:${id}`, category] as const)
  )
)

export function libraryCategory(entry: AssetCatalogueEntry): string {
  if (entry.id.startsWith("block:"))
    return blockCategoryById.get(entry.id) ?? "blocks"
  if (entry.id.startsWith("material:")) return "materials"
  return entry.category
}

export const libraryCategories = [
  {
    id: "blocks",
    label: "Terrain & surfaces",
    description: "Grass, dirt, stone, sand, ice, mud and bedrock.",
    group: "World",
  },
  {
    id: "construction-blocks",
    label: "Construction blocks",
    description: "Solid building blocks for structures, bridges and platforms.",
    group: "World",
  },
  {
    id: "fluid-blocks",
    label: "Fluids",
    description:
      "Water, currents and waterfalls for swimming and fluid interaction.",
    group: "World",
  },
  {
    id: "nature-blocks",
    label: "Scenery & lighting",
    description: "Foliage, flowers and environmental light sources.",
    group: "World",
  },
  {
    id: "materials",
    label: "Materials",
    description:
      "Visual appearance and opacity, separate from block behaviour.",
    group: "World",
  },
  {
    id: "gameplay-objects",
    label: "Gameplay objects",
    description: "Interactive blocks, hazards, checkpoints and objectives.",
    group: "Gameplay",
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
    entries: GAME_CONTENT_REGISTRY.assets.filter(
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
