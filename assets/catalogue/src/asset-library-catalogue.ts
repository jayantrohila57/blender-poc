import type {
  AssetCatalogueCategoryId,
  AssetCatalogueEntry,
  AssetCatalogueGroup,
} from "./asset-catalogue.types"

/** Single browse taxonomy shared by every registry consumer. */
export const ASSET_LIBRARY_GROUP_LABELS: Readonly<
  Record<AssetCatalogueGroup, string>
> = {
  World: "World Assets",
  Gameplay: "Game Assets",
  Presentation: "Presentation",
  "Design System": "Design System",
}

export const ASSET_LIBRARY_CATALOGUE_CATEGORIES: Readonly<
  Record<
    AssetCatalogueCategoryId,
    { label: string; description: string; group: AssetCatalogueGroup }
  >
> = {
  blocks: {
    label: "Terrain & surfaces",
    description: "Ground and natural surface blocks.",
    group: "World",
  },
  "construction-blocks": {
    label: "Construction blocks",
    description: "Solid building blocks for structures and bridges.",
    group: "World",
  },
  "fluid-blocks": {
    label: "Fluids",
    description: "Water, currents and waterfalls for fluid interaction.",
    group: "World",
  },
  "nature-blocks": {
    label: "Scenery & lighting",
    description: "Foliage, flowers and environmental light sources.",
    group: "World",
  },
  materials: {
    label: "Materials",
    description:
      "Visual appearance and opacity, separate from block behaviour.",
    group: "World",
  },
  "terrain-environments": {
    label: "Terrain & biomes",
    description: "Production terrain profiles and biome definitions.",
    group: "World",
  },
  "vegetation-structures": {
    label: "Structure templates",
    description: "Reusable production vegetation and obstacle templates.",
    group: "World",
  },
  "world-metrics": {
    label: "Voxel metrics & faces",
    description: "Shared unit measurements and lattice face definitions.",
    group: "World",
  },
  "world-sizes": {
    label: "World sizes",
    description: "Registered world dimensions.",
    group: "World",
  },
  "gameplay-objects": {
    label: "Gameplay objects",
    description: "Interactive blocks, hazards and objectives.",
    group: "Gameplay",
  },
  "player-attributes": {
    label: "Player attributes",
    description: "HP, energy, mana, regeneration and secondary properties.",
    group: "Gameplay",
  },
  "player-movement": {
    label: "Movement definitions",
    description:
      "Read-only movement phases and tuning; live tests belong in Lab.",
    group: "Gameplay",
  },
  "abilities-elemental": {
    label: "Abilities",
    description: "Registered ability costs, effects and activation rules.",
    group: "Gameplay",
  },
  elements: {
    label: "Elements",
    description: "Registered elemental definitions.",
    group: "Gameplay",
  },
  "status-effects": {
    label: "Status effects",
    description: "Stacking, modifiers and recovery rules.",
    group: "Gameplay",
  },
  "ability-compositions": {
    label: "Ability compositions",
    description: "Future combination contracts; not executable recipes.",
    group: "Gameplay",
  },
  levels: {
    label: "Level profiles",
    description: "Registered level capabilities and attribute configuration.",
    group: "Gameplay",
  },
  "lighting-weather": {
    label: "Environment profiles",
    description: "Game lighting, fog, background and presentation tokens.",
    group: "Presentation",
  },
  "ui-components": {
    label: "UI components",
    description: "Shared UI features and catalogue layouts.",
    group: "Design System",
  },
}

const UI_FEATURE_ENTRIES: readonly AssetCatalogueEntry[] = [
  {
    id: "ui:inspector-accordion",
    category: "ui-components",
    title: "Inspector accordion",
    description:
      "Collapsible inspector sections used in Lab and game secondary rail.",
    tags: ["features", "inspector"],
  },
  {
    id: "ui:property-row",
    category: "ui-components",
    title: "Inspector property row",
    description: "Label/value grid rows for live diagnostics panels.",
    tags: ["features", "property-editor"],
  },
  {
    id: "ui:shell-workspace",
    category: "ui-components",
    title: "Workspace layout",
    description: "Center inset with header/footer chrome and sidebar rails.",
    tags: ["features", "app-shell"],
  },
]

export const ASSET_LIBRARY_FEATURE_ENTRIES: readonly AssetCatalogueEntry[] = [
  ...UI_FEATURE_ENTRIES,
]
