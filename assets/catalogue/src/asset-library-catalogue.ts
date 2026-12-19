import type {
  AssetCatalogueCategoryId,
  AssetCatalogueEntry,
} from "./asset-catalogue.types"

/** Library browse taxonomy and UI feature stubs (not production mesh binaries). */
export const ASSET_LIBRARY_CATALOGUE_CATEGORIES: Readonly<
  Record<AssetCatalogueCategoryId, { label: string; description: string }>
> = {
  "blocks-materials": {
    label: "Blocks & materials",
    description:
      "Voxel block types and surface materials from the voxel registry.",
  },
  "terrain-environments": {
    label: "Terrain & environments",
    description: "Terrain profiles, biomes, and environment presets.",
  },
  "vegetation-structures": {
    label: "Vegetation & structures",
    description: "Foliage, props, and structural prefabs.",
  },
  entities: {
    label: "Entities",
    description: "Entity meshes, rigs, and archetypes.",
  },
  "abilities-elemental": {
    label: "Abilities & elemental visuals",
    description: "Ability VFX variants (behaviour lives in gameplay modules).",
  },
  "vfx-particles": {
    label: "Visual effects & particles",
    description: "Particle systems and post-processing accents.",
  },
  animations: {
    label: "Animations",
    description: "Clips, blends, and presentation timing.",
  },
  "lighting-weather": {
    label: "Lighting & weather",
    description: "Sky, time-of-day, fog, and weather presentation.",
  },
  "textures-audio": {
    label: "Textures & audio",
    description: "Bitmap sources and sound definitions.",
  },
  "ui-components": {
    label: "UI components & compositions",
    description: "Shared UI features and catalogue layouts.",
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
