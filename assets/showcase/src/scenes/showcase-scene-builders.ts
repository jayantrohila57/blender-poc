import { VOXEL_BLOCK } from "@modules/voxel"
import { createWorldVoxelVolume } from "@modules/world"
import type { WorldVoxelVolume } from "@modules/world/world-voxel.types"
import type {
  ShowcaseSceneBuildInput,
  ShowcaseScenePresetId,
} from "../contracts/showcase.types"
import { SHOWCASE_PRESET_BUILDERS } from "./showcase-preset-builders"
import {
  showcaseResolveMaterialId,
  showcaseResolvePrimaryBlock,
} from "./showcase-resolve-primary-block"

function resolvePresetId(
  input: ShowcaseSceneBuildInput
): ShowcaseScenePresetId {
  for (const mode of input.definition.modes) {
    if (mode.id !== input.mode) continue
    const variant = mode.variants.find((item) => item.id === input.variant)
    if (variant) return variant.scenePresetId
  }
  return "single"
}

function mixedCompanionBlock(materialId: string) {
  switch (materialId) {
    case "voxel-grass":
      return VOXEL_BLOCK.DIRT
    case "voxel-sand":
      return VOXEL_BLOCK.STONE
    case "voxel-ice":
      return VOXEL_BLOCK.WATER
    case "voxel-mud":
      return VOXEL_BLOCK.DIRT
    default:
      return VOXEL_BLOCK.STONE
  }
}

export function showcaseBuildSceneVolume(
  input: ShowcaseSceneBuildInput
): WorldVoxelVolume {
  const volume = createWorldVoxelVolume()
  const primary = showcaseResolvePrimaryBlock(input.definition.target)
  const materialId = showcaseResolveMaterialId(input.definition.target)
  const preset = resolvePresetId(input)
  const gridSize = input.gridSize
  const builder =
    SHOWCASE_PRESET_BUILDERS[preset] ?? SHOWCASE_PRESET_BUILDERS.single
  const defaultCompanion = mixedCompanionBlock(materialId)
  builder({
    volume,
    primary,
    companion:
      defaultCompanion === primary ? VOXEL_BLOCK.DIRT : defaultCompanion,
    gridSize,
    half: Math.floor(gridSize / 2),
  })
  return volume
}
