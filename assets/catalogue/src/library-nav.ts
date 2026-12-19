import type {
  LibraryCategorySlug,
  LibraryNavCategoryDefinition,
  LibraryNavGroupDefinition,
  LibraryNavGroupId,
} from "./asset-catalogue.types"

export const LIBRARY_NAV_GROUPS: readonly LibraryNavGroupDefinition[] = [
  { id: "world-assets", label: "World Assets" },
  { id: "game-assets", label: "Game Assets" },
  { id: "presentation", label: "Presentation" },
  { id: "design-system", label: "Design System" },
]

export const LIBRARY_NAV_CATEGORIES: readonly LibraryNavCategoryDefinition[] = [
  {
    slug: "blocks",
    label: "Blocks",
    group: "world-assets",
    description: "Voxel block types from the production registry.",
  },
  {
    slug: "materials",
    label: "Materials",
    group: "world-assets",
    description: "Surface materials and visual roles.",
  },
  {
    slug: "terrain",
    label: "Terrain",
    group: "world-assets",
    description: "Heightfields and terrain meshes.",
  },
  {
    slug: "vegetation",
    label: "Vegetation",
    group: "world-assets",
    description: "Foliage and plants.",
  },
  {
    slug: "structures",
    label: "Structures",
    group: "world-assets",
    description: "Built props and structural tiles.",
  },
  {
    slug: "environments",
    label: "Environments",
    group: "world-assets",
    description: "Sky, fog, and environment presets.",
  },
  {
    slug: "player",
    label: "Player",
    group: "game-assets",
    description: "Player mesh and presentation.",
  },
  {
    slug: "entities",
    label: "Entities",
    group: "game-assets",
    description: "Entity archetypes.",
  },
  {
    slug: "abilities",
    label: "Abilities",
    group: "game-assets",
    description: "Ability visuals.",
  },
  {
    slug: "elemental-effects",
    label: "Elemental Effects",
    group: "game-assets",
    description: "Elemental VFX.",
  },
  {
    slug: "animations",
    label: "Animations",
    group: "game-assets",
    description: "Animation clips.",
  },
  {
    slug: "particles",
    label: "Particles",
    group: "game-assets",
    description: "Particle systems.",
  },
  {
    slug: "lighting",
    label: "Lighting",
    group: "presentation",
    description: "Lights and time of day.",
  },
  {
    slug: "weather",
    label: "Weather",
    group: "presentation",
    description: "Weather presentation.",
  },
  {
    slug: "textures",
    label: "Textures",
    group: "presentation",
    description: "Bitmap sources.",
  },
  {
    slug: "audio",
    label: "Audio",
    group: "presentation",
    description: "Sound definitions.",
  },
  {
    slug: "design-tokens",
    label: "Design Tokens",
    group: "design-system",
    description: "Theme and game environment tokens.",
  },
  {
    slug: "ui-components",
    label: "UI Components",
    group: "design-system",
    description: "Primitives from `@workspace/ui`.",
  },
  {
    slug: "features",
    label: "Features",
    group: "design-system",
    description: "Feature compositions.",
  },
  {
    slug: "layouts",
    label: "Layouts",
    group: "design-system",
    description: "Shell and workspace layouts.",
  },
  {
    slug: "game-hud",
    label: "Game HUD",
    group: "design-system",
    description: "Gameplay overlays.",
  },
]

export function libraryCategoryBySlug(
  slug: LibraryCategorySlug
): LibraryNavCategoryDefinition | undefined {
  return LIBRARY_NAV_CATEGORIES.find((entry) => entry.slug === slug)
}

export function libraryCategoriesInGroup(
  group: LibraryNavGroupId
): readonly LibraryNavCategoryDefinition[] {
  return LIBRARY_NAV_CATEGORIES.filter((entry) => entry.group === group)
}
