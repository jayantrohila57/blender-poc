import {
  VOXEL_BLOCK_BY_ID,
  VOXEL_MATERIAL_BY_ID,
  type VoxelBlockId,
  type VoxelMaterialId,
} from "@modules/voxel"
import type { AssetCatalogueEntry } from "./asset-catalogue.types"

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
      ...(material?.surfaceColor
        ? [
            {
              id: "swatch",
              label: "Surface colour",
              type: "color" as const,
              defaultValue: material.surfaceColor,
            },
          ]
        : []),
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

/** Production voxel block/material preview entries (no Library-only navigation). */
export const ASSET_PRODUCTION_ENTRIES: readonly AssetCatalogueEntry[] = [
  ...BLOCK_PREVIEW_IDS.map(blockEntry),
  ...MATERIAL_PREVIEW_IDS.map(materialEntry),
]
