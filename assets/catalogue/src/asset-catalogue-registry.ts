import {
  VOXEL_BLOCK_BY_ID,
  VOXEL_MATERIAL_BY_ID,
  type VoxelBlockId,
  type VoxelMaterialId,
} from "@modules/voxel"
import type {
  AssetCatalogueCategoryId,
  AssetCatalogueEntry,
} from "./asset-catalogue.types"

const BLOCK_PREVIEW_IDS: readonly VoxelBlockId[] = [
  "grass",
  "stone",
  "wood",
  "water",
  "glass",
  "hazard",
  "crate",
  "checkpoint",
]

const MATERIAL_PREVIEW_IDS: readonly VoxelMaterialId[] = [
  "voxel-grass",
  "voxel-dirt",
  "voxel-stone",
  "voxel-water",
  "voxel-torch",
  "voxel-foliage",
]

function blockEntry(blockId: VoxelBlockId): AssetCatalogueEntry {
  const block = VOXEL_BLOCK_BY_ID[blockId]
  const material = VOXEL_MATERIAL_BY_ID[block.visual.materialId]
  return {
    id: `block:${blockId}`,
    category: "blocks-materials",
    title: block.displayName,
    description: `Block type \`${blockId}\` with material \`${block.visual.materialId}\`.`,
    tags: [block.visual.materialId],
    variants: material?.surfaceColor
      ? [{ id: "default", label: "Surface swatch" }]
      : undefined,
    properties: [
      {
        id: "opacity",
        label: "Material opacity",
        type: "number",
        defaultValue: material?.defaultOpacity ?? 1,
        min: 0,
        max: 1,
        step: 0.05,
      },
    ],
  }
}

function materialEntry(materialId: VoxelMaterialId): AssetCatalogueEntry {
  const material = VOXEL_MATERIAL_BY_ID[materialId]
  return {
    id: `material:${materialId}`,
    category: "blocks-materials",
    title: materialId.replace(/^voxel-/, "").replace(/-/g, " "),
    description: `Voxel surface material \`${materialId}\`.`,
    tags: material.sceneMaterialRole ? [material.sceneMaterialRole] : [],
    properties: material.surfaceColor
      ? [
          {
            id: "swatch",
            label: "Surface colour",
            type: "color",
            defaultValue: material.surfaceColor,
          },
        ]
      : [],
  }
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

export const ASSET_CATALOGUE_CATEGORIES: Readonly<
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

export const ASSET_CATALOGUE_ENTRIES: readonly AssetCatalogueEntry[] = [
  ...BLOCK_PREVIEW_IDS.map(blockEntry),
  ...MATERIAL_PREVIEW_IDS.map(materialEntry),
  ...UI_FEATURE_ENTRIES,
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
