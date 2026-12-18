import type { VoxelBlockDefinition } from "@modules/voxel/voxel-block.types"
import type { VoxelBlockId } from "@modules/voxel/voxel-block-id.types"
import type { VoxelMaterialId } from "@modules/voxel/voxel-material-id.types"
import { VOXEL_MATERIAL_BY_ID } from "@modules/voxel/voxel-material-registry"

const VOXEL_BLOCK_LIST = [
  {
    id: "air",
    displayName: "Air",
    visual: { materialId: "voxel-air", opacity: null },
    physical: {
      solid: false,
      collision: false,
      densityKgPerCubicMeter: null,
      friction: null,
    },
    behaviour: { durability: 0, flammability: 0 },
  },
  {
    id: "grass",
    displayName: "Grass",
    visual: { materialId: "voxel-grass", opacity: null },
    physical: {
      solid: true,
      collision: true,
      densityKgPerCubicMeter: 450,
      friction: 0.85,
    },
    behaviour: { durability: 2, flammability: 0.35 },
  },
  {
    id: "dirt",
    displayName: "Dirt",
    visual: { materialId: "voxel-dirt", opacity: null },
    physical: {
      solid: true,
      collision: true,
      densityKgPerCubicMeter: 1600,
      friction: 0.9,
    },
    behaviour: { durability: 4, flammability: 0 },
  },
  {
    id: "stone",
    displayName: "Stone",
    visual: { materialId: "voxel-stone", opacity: null },
    physical: {
      solid: true,
      collision: true,
      densityKgPerCubicMeter: 2600,
      friction: 0.95,
    },
    behaviour: { durability: 12, flammability: 0 },
  },
  {
    id: "wood",
    displayName: "Wood",
    visual: { materialId: "voxel-wood", opacity: null },
    physical: {
      solid: true,
      collision: true,
      densityKgPerCubicMeter: 700,
      friction: 0.7,
    },
    behaviour: { durability: 5, flammability: 0.65 },
  },
  {
    id: "leaves",
    displayName: "Leaves",
    visual: { materialId: "voxel-foliage", opacity: null },
    physical: {
      solid: true,
      collision: true,
      densityKgPerCubicMeter: 200,
      friction: 0.5,
    },
    behaviour: { durability: 1, flammability: 0.9 },
  },
  {
    id: "water",
    displayName: "Water",
    visual: { materialId: "voxel-water", opacity: null },
    physical: {
      solid: false,
      collision: false,
      densityKgPerCubicMeter: 1000,
      friction: null,
    },
    behaviour: { durability: 0, flammability: 0 },
  },
  {
    id: "glass",
    displayName: "Glass",
    visual: { materialId: "voxel-glass", opacity: null },
    physical: {
      solid: true,
      collision: true,
      densityKgPerCubicMeter: 2500,
      friction: 0.4,
    },
    behaviour: { durability: 3, flammability: 0 },
  },
] as const satisfies readonly VoxelBlockDefinition[]

export const VOXEL_BLOCK_IDS = VOXEL_BLOCK_LIST.map(
  (block) => block.id
) as VoxelBlockId[]

export const VOXEL_BLOCK_BY_ID: Readonly<
  Record<VoxelBlockId, VoxelBlockDefinition>
> = Object.fromEntries(
  VOXEL_BLOCK_LIST.map((block) => [block.id, block])
) as Record<VoxelBlockId, VoxelBlockDefinition>

export function voxelGetBlockDefinition(
  blockId: VoxelBlockId
): VoxelBlockDefinition {
  return VOXEL_BLOCK_BY_ID[blockId]
}

export function voxelResolveBlockOpacityFromDefinition(
  block: VoxelBlockDefinition
): number {
  if (block.visual.opacity !== null) {
    return block.visual.opacity
  }

  return VOXEL_MATERIAL_BY_ID[block.visual.materialId].defaultOpacity
}

export function voxelResolveBlockOpacity(blockId: VoxelBlockId): number {
  return voxelResolveBlockOpacityFromDefinition(VOXEL_BLOCK_BY_ID[blockId])
}

function voxelAssertMaterialExists(materialId: VoxelMaterialId): void {
  if (!VOXEL_MATERIAL_BY_ID[materialId]) {
    throw new Error(`Unknown voxel material id: ${materialId}`)
  }
}

export function voxelValidateBlockRegistry(
  blocks: readonly VoxelBlockDefinition[] = VOXEL_BLOCK_LIST
): void {
  const ids = new Set<VoxelBlockId>()
  for (const block of blocks) {
    if (ids.has(block.id)) {
      throw new Error(`Duplicate voxel block id: ${block.id}`)
    }
    ids.add(block.id)
    voxelAssertMaterialExists(block.visual.materialId)

    if (block.behaviour.flammability < 0 || block.behaviour.flammability > 1) {
      throw new Error(`Block ${block.id} flammability must be in [0, 1].`)
    }

    if (block.physical.collision && block.physical.friction === null) {
      throw new Error(
        `Block ${block.id} needs friction when collision is enabled.`
      )
    }

    if (!block.physical.collision && block.physical.friction !== null) {
      throw new Error(
        `Block ${block.id} friction must be null without collision.`
      )
    }

    if (block.id === "air" && block.physical.solid) {
      throw new Error("Air must not be solid.")
    }
  }
}

voxelValidateBlockRegistry()
