import {
  VOXEL_BLOCK_BY_ID,
  VOXEL_BLOCK_IDS,
  VOXEL_MATERIAL_BY_ID,
  type VoxelBlockId,
  type VoxelMaterialId,
  voxelResolveBlockOpacity,
} from "@modules/voxel"
import type { AssetCatalogueEntry } from "./asset-catalogue.types"

const BLOCK_PREVIEW_IDS = VOXEL_BLOCK_IDS.filter((id) => id !== "air")
const MATERIAL_PREVIEW_IDS = (
  Object.keys(VOXEL_MATERIAL_BY_ID) as VoxelMaterialId[]
).filter((id) => VOXEL_MATERIAL_BY_ID[id].surfaceColor !== null)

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
        defaultValue: voxelResolveBlockOpacity(blockId),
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
          {
            id: "opacity",
            label: "Material opacity",
            type: "number",
            defaultValue: material.defaultOpacity,
            min: 0,
            max: 1,
            step: 0.05,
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
