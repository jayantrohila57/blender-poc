import {
  VOXEL_BLOCK,
  VOXEL_BLOCK_BY_ID,
  VOXEL_BLOCK_IDS,
  VOXEL_CUBE_BODY,
  VOXEL_MATERIAL_BY_ID,
  VOXEL_UNIT,
  type VoxelBlockId,
  type VoxelMaterialId,
  voxelGetMaterialDefinition,
  voxelResolveBlockOpacity,
} from "@modules/voxel"
import type {
  AssetCatalogueEntry,
  AssetCatalogueProperty,
  AssetVoxelPreviewSpec,
} from "./asset-catalogue.types"

function voxelPreviewFromMaterial(
  materialId: VoxelMaterialId,
  opacityOverride?: number
): AssetVoxelPreviewSpec | undefined {
  const material = voxelGetMaterialDefinition(materialId)
  if (!material.surfaceColor) return undefined
  return {
    color: material.surfaceColor,
    opacity: opacityOverride ?? material.defaultOpacity,
    footprintMeters: VOXEL_UNIT.cubeFootprintMeters,
    centerHeightMeters: VOXEL_CUBE_BODY.cubeCenterHeightMeters,
  }
}

function opacityProperty(
  defaultValue: number
): readonly AssetCatalogueProperty[] {
  return [
    {
      id: "opacity",
      label: "Opacity",
      type: "number",
      defaultValue,
      min: 0,
      max: 1,
      step: 0.05,
    },
  ]
}

function blockCatalogueEntry(blockId: VoxelBlockId): AssetCatalogueEntry {
  const block = VOXEL_BLOCK_BY_ID[blockId]
  const material = VOXEL_MATERIAL_BY_ID[block.visual.materialId]
  const opacity = voxelResolveBlockOpacity(blockId)
  const voxelPreview = voxelPreviewFromMaterial(
    block.visual.materialId,
    opacity
  )
  return {
    id: `block:${blockId}`,
    category: "blocks",
    title: block.displayName,
    description: `Production block \`${blockId}\` (material \`${block.visual.materialId}\`).`,
    tags: [blockId, block.visual.materialId],
    previewRenderer: "voxel-block",
    productionRef: { kind: "voxel-block", blockId },
    voxelPreview,
    properties: opacityProperty(material?.defaultOpacity ?? opacity),
    usage: `@modules/voxel — \`VOXEL_BLOCK_BY_ID[${JSON.stringify(blockId)}]\``,
  }
}

function materialCatalogueEntry(
  materialId: VoxelMaterialId
): AssetCatalogueEntry | null {
  const material = voxelGetMaterialDefinition(materialId)
  if (materialId === "voxel-air" || !material.surfaceColor) return null
  const voxelPreview = voxelPreviewFromMaterial(materialId)
  const title = materialId.replace(/^voxel-/, "").replace(/-/g, " ")
  return {
    id: `material:${materialId}`,
    category: "materials",
    title: title.charAt(0).toUpperCase() + title.slice(1),
    description: `Surface material \`${materialId}\`${
      material.sceneMaterialRole ? ` (role: ${material.sceneMaterialRole})` : ""
    }.`,
    tags: [
      materialId,
      ...(material.sceneMaterialRole ? [material.sceneMaterialRole] : []),
    ],
    previewRenderer: "voxel-material",
    productionRef: { kind: "voxel-material", materialId },
    voxelPreview,
    properties: opacityProperty(material.defaultOpacity),
    usage: `@modules/voxel — \`VOXEL_MATERIAL_BY_ID[${JSON.stringify(materialId)}]\``,
  }
}

const BLOCK_IDS_FOR_CATALOGUE = VOXEL_BLOCK_IDS.filter(
  (id) => id !== VOXEL_BLOCK.AIR
)

const MATERIAL_IDS_FOR_CATALOGUE = Object.keys(
  VOXEL_MATERIAL_BY_ID
) as VoxelMaterialId[]

export const ASSET_VOXEL_BLOCK_ENTRIES: readonly AssetCatalogueEntry[] =
  BLOCK_IDS_FOR_CATALOGUE.map(blockCatalogueEntry)

export const ASSET_VOXEL_MATERIAL_ENTRIES: readonly AssetCatalogueEntry[] =
  MATERIAL_IDS_FOR_CATALOGUE.map(materialCatalogueEntry).filter(
    (entry): entry is AssetCatalogueEntry => entry !== null
  )

export const ASSET_VOXEL_ENTRIES: readonly AssetCatalogueEntry[] = [
  ...ASSET_VOXEL_BLOCK_ENTRIES,
  ...ASSET_VOXEL_MATERIAL_ENTRIES,
]
