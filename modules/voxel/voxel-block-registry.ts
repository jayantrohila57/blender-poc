import { VOXEL_BLOCK } from "@modules/voxel/voxel-block.constants"
import type {
  VoxelBlockDefinition,
  VoxelBlockGameplayProperties,
  VoxelBlockPhysicalProperties,
} from "@modules/voxel/voxel-block.types"
import type { VoxelBlockId } from "@modules/voxel/voxel-block-id.types"
import { VOXEL_FACE_POSITIVE_X } from "@modules/voxel/voxel-face.constants"
import type { VoxelMaterialId } from "@modules/voxel/voxel-material-id.types"
import { VOXEL_MATERIAL_BY_ID } from "@modules/voxel/voxel-material-registry"

const DEFAULT_GAMEPLAY: VoxelBlockGameplayProperties = {
  breakable: false,
  interactive: false,
  slippery: false,
  speedFactor: 1,
  damage: 0,
  water: false,
  buoyancy: 0,
  current: null,
}

const WATER_GAMEPLAY = {
  ...DEFAULT_GAMEPLAY,
  water: true,
  buoyancy: 1,
  speedFactor: 0.65,
}

function voxelSolid(
  densityKgPerCubicMeter: number,
  friction: number
): VoxelBlockPhysicalProperties {
  return { solid: true, collision: true, densityKgPerCubicMeter, friction }
}

function voxelNonSolid(
  densityKgPerCubicMeter: number | null = null
): VoxelBlockPhysicalProperties {
  return {
    solid: false,
    collision: false,
    densityKgPerCubicMeter,
    friction: null,
  }
}

const VOXEL_BLOCK_PROPERTIES = {
  [VOXEL_BLOCK.AIR]: {
    displayName: "Air",
    visual: { materialId: "voxel-air", opacity: null },
    physical: voxelNonSolid(),
    behaviour: { durability: 0, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY },
  },
  [VOXEL_BLOCK.GRASS]: {
    displayName: "Grass",
    visual: { materialId: "voxel-grass", opacity: null },
    physical: voxelSolid(450, 0.85),
    behaviour: { durability: 2, flammability: 0.35 },
    gameplay: { ...DEFAULT_GAMEPLAY, breakable: true },
  },
  [VOXEL_BLOCK.DIRT]: {
    displayName: "Dirt",
    visual: { materialId: "voxel-dirt", opacity: null },
    physical: voxelSolid(1600, 0.9),
    behaviour: { durability: 4, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY, breakable: true },
  },
  [VOXEL_BLOCK.STONE]: {
    displayName: "Stone",
    visual: { materialId: "voxel-stone", opacity: null },
    physical: voxelSolid(2600, 0.95),
    behaviour: { durability: 12, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY, breakable: true },
  },
  [VOXEL_BLOCK.WOOD]: {
    displayName: "Wood",
    visual: { materialId: "voxel-wood", opacity: null },
    physical: voxelSolid(700, 0.7),
    behaviour: { durability: 5, flammability: 0.65 },
    gameplay: { ...DEFAULT_GAMEPLAY, breakable: true },
  },
  [VOXEL_BLOCK.LEAVES]: {
    displayName: "Leaves",
    visual: { materialId: "voxel-foliage", opacity: null },
    physical: voxelSolid(200, 0.5),
    behaviour: { durability: 1, flammability: 0.9 },
    gameplay: { ...DEFAULT_GAMEPLAY, breakable: true },
  },
  [VOXEL_BLOCK.WATER]: {
    displayName: "Water",
    visual: { materialId: "voxel-water", opacity: null },
    physical: voxelNonSolid(1000),
    behaviour: { durability: 0, flammability: 0 },
    gameplay: { ...WATER_GAMEPLAY },
  },
  [VOXEL_BLOCK.GLASS]: {
    displayName: "Glass",
    visual: { materialId: "voxel-glass", opacity: null },
    physical: voxelSolid(2500, 0.4),
    behaviour: { durability: 3, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY, breakable: true },
  },
  [VOXEL_BLOCK.SAND]: {
    displayName: "Sand",
    visual: { materialId: "voxel-sand", opacity: null },
    physical: voxelSolid(1600, 0.8),
    behaviour: { durability: 2, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY, breakable: true, speedFactor: 0.85 },
  },
  [VOXEL_BLOCK.ICE]: {
    displayName: "Ice",
    visual: { materialId: "voxel-ice", opacity: null },
    physical: voxelSolid(917, 0.05),
    behaviour: { durability: 3, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY, breakable: true, slippery: true },
  },
  [VOXEL_BLOCK.MUD]: {
    displayName: "Mud",
    visual: { materialId: "voxel-mud", opacity: null },
    physical: voxelSolid(1750, 1),
    behaviour: { durability: 2, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY, breakable: true, speedFactor: 0.5 },
  },
  [VOXEL_BLOCK.HAZARD]: {
    displayName: "Hazard",
    visual: { materialId: "voxel-hazard", opacity: null },
    physical: voxelSolid(2600, 0.9),
    behaviour: { durability: 0, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY, damage: 1 },
  },
  [VOXEL_BLOCK.BEDROCK]: {
    displayName: "Bedrock",
    visual: { materialId: "voxel-bedrock", opacity: null },
    physical: voxelSolid(3000, 0.95),
    behaviour: { durability: 0, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY },
  },
  [VOXEL_BLOCK.CRATE]: {
    displayName: "Crate",
    visual: { materialId: "voxel-crate", opacity: null },
    physical: voxelSolid(350, 0.6),
    behaviour: { durability: 3, flammability: 0.65 },
    gameplay: { ...DEFAULT_GAMEPLAY, breakable: true, interactive: true },
  },
  [VOXEL_BLOCK.SWITCH]: {
    displayName: "Switch",
    visual: { materialId: "voxel-switch", opacity: null },
    physical: voxelNonSolid(),
    behaviour: { durability: 0, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY, interactive: true },
  },
  [VOXEL_BLOCK.DOOR]: {
    displayName: "Door",
    visual: { materialId: "voxel-door", opacity: null },
    physical: voxelSolid(780, 0.7),
    behaviour: { durability: 0, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY, interactive: true },
  },
  [VOXEL_BLOCK.PLATE]: {
    displayName: "Pressure Plate",
    visual: { materialId: "voxel-plate", opacity: null },
    physical: voxelNonSolid(),
    behaviour: { durability: 0, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY, interactive: true },
  },
  [VOXEL_BLOCK.COLLECTIBLE]: {
    displayName: "Collectible",
    visual: { materialId: "voxel-collectible", opacity: null },
    physical: voxelNonSolid(),
    behaviour: { durability: 0, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY, interactive: true },
  },
  [VOXEL_BLOCK.CHECKPOINT]: {
    displayName: "Checkpoint",
    visual: { materialId: "voxel-checkpoint", opacity: null },
    physical: voxelNonSolid(),
    behaviour: { durability: 0, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY, interactive: true },
  },
  [VOXEL_BLOCK.DESTINATION]: {
    displayName: "Destination",
    visual: { materialId: "voxel-destination", opacity: null },
    physical: voxelNonSolid(),
    behaviour: { durability: 0, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY, interactive: true },
  },
  [VOXEL_BLOCK.CURRENT]: {
    displayName: "Current",
    visual: { materialId: "voxel-current", opacity: null },
    physical: voxelNonSolid(1000),
    behaviour: { durability: 0, flammability: 0 },
    gameplay: { ...WATER_GAMEPLAY, current: VOXEL_FACE_POSITIVE_X },
  },
  [VOXEL_BLOCK.WATERFALL]: {
    displayName: "Waterfall",
    visual: { materialId: "voxel-waterfall", opacity: null },
    physical: voxelNonSolid(1000),
    behaviour: { durability: 0, flammability: 0 },
    gameplay: { ...WATER_GAMEPLAY },
  },
  [VOXEL_BLOCK.PLATFORM]: {
    displayName: "Platform",
    visual: { materialId: "voxel-platform", opacity: null },
    physical: voxelSolid(2000, 0.85),
    behaviour: { durability: 0, flammability: 0 },
    gameplay: { ...DEFAULT_GAMEPLAY },
  },
  [VOXEL_BLOCK.TORCH]: {
    displayName: "Torch",
    visual: { materialId: "voxel-torch", opacity: null },
    physical: voxelNonSolid(),
    behaviour: { durability: 1, flammability: 0.65 },
    gameplay: { ...DEFAULT_GAMEPLAY, breakable: true },
  },
  [VOXEL_BLOCK.FLOWER]: {
    displayName: "Flower",
    visual: { materialId: "voxel-flower", opacity: null },
    physical: voxelNonSolid(),
    behaviour: { durability: 1, flammability: 0.9 },
    gameplay: { ...DEFAULT_GAMEPLAY, breakable: true },
  },
} satisfies Record<VoxelBlockId, Omit<VoxelBlockDefinition, "id">>

export const VOXEL_BLOCK_IDS = Object.values(VOXEL_BLOCK)

const VOXEL_BLOCK_LIST: VoxelBlockDefinition[] = VOXEL_BLOCK_IDS.map((id) => ({
  id,
  ...VOXEL_BLOCK_PROPERTIES[id],
}))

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

    if (block.id === VOXEL_BLOCK.AIR && block.physical.solid) {
      throw new Error("Air must not be solid.")
    }
  }
}

voxelValidateBlockRegistry()
