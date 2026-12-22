import { ASSET_PRODUCTION_ENTRIES } from "@assets/catalogue"
import {
  VOXEL_BLOCK_BY_ID,
  VOXEL_BLOCK_IDS,
  VOXEL_MATERIAL_BY_ID,
  type VoxelBlockId,
  type VoxelMaterialId,
} from "@modules/voxel"
import type { ShowcaseDefinition } from "../contracts/showcase.types"
import {
  showcaseDefaultConditions,
  showcaseMaterialProfile,
  showcaseModesForProfile,
} from "./showcase-mode-templates"

function buildMaterialShowcase(
  assetId: string,
  materialId: VoxelMaterialId
): ShowcaseDefinition {
  const profile = showcaseMaterialProfile(materialId)
  const modes = showcaseModesForProfile(profile)
  const base = showcaseDefaultConditions()
  const previewOpacity = profile !== "interactive" && profile !== "lighting"
  return {
    assetId,
    target: { kind: "material", materialId },
    defaultMode: profile === "water" ? "surface" : "individual",
    modes,
    conditions: { ...base, previewOpacity },
  }
}

function buildBlockShowcase(
  assetId: string,
  blockId: VoxelBlockId
): ShowcaseDefinition {
  const materialId = VOXEL_BLOCK_BY_ID[blockId].visual.materialId
  const definition = buildMaterialShowcase(assetId, materialId)
  return { ...definition, target: { kind: "block", blockId } }
}

const registry = new Map<string, ShowcaseDefinition>()

for (const entry of ASSET_PRODUCTION_ENTRIES) {
  if (entry.id.startsWith("material:")) {
    const materialId = entry.id.slice(9) as VoxelMaterialId
    const material = VOXEL_MATERIAL_BY_ID[materialId]
    if (!material.surfaceColor) continue
    if (
      !VOXEL_BLOCK_IDS.some(
        (id) =>
          id !== "air" && VOXEL_BLOCK_BY_ID[id].visual.materialId === materialId
      )
    )
      continue
    registry.set(entry.id, buildMaterialShowcase(entry.id, materialId))
    continue
  }
  if (entry.id.startsWith("block:")) {
    const blockId = entry.id.slice(6) as VoxelBlockId
    registry.set(entry.id, buildBlockShowcase(entry.id, blockId))
  }
}

export const SHOWCASE_REGISTRY: ReadonlyMap<string, ShowcaseDefinition> =
  registry

export function showcaseDefinitionByAssetId(
  assetId: string
): ShowcaseDefinition | undefined {
  return SHOWCASE_REGISTRY.get(assetId)
}

export function showcaseHasShowcase(assetId: string): boolean {
  return SHOWCASE_REGISTRY.has(assetId)
}

export function showcaseRegistryAssetCount(): number {
  return SHOWCASE_REGISTRY.size
}
