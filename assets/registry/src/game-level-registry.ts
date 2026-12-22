import type { EnvironmentBiomeId } from "@modules/environment"
import type {
  GameplayEncounter,
  GameplayGroundFeature,
  GameplayLevelResourceDefaults,
  GameplayPickupPlacement,
} from "@modules/gameplay"
import type { PlayerMovementState, PlayerTuning } from "@modules/player"
import { VOXEL_BLOCK, VOXEL_UNIT, type VoxelBlockId } from "@modules/voxel"
import type {
  WorldFlatGroundProfile,
  WorldZoneDefinition,
} from "@modules/world"
import { GAME_CONTENT_REGISTRY } from "./game-content-registry"
import { GAME_GOD_DIALOGUES } from "./game-encounter-registry"

/** Level authoring data; mandatory recovery/gravity states are not user-selectable abilities. */
export type GameLevelProfile = Readonly<{
  id: string
  label: string
  biome: EnvironmentBiomeId
  blocks: readonly VoxelBlockId[]
  movements: readonly PlayerMovementState[]
  abilities: readonly string[]
  abilityUnlocks?: Readonly<Record<number, readonly string[]>>
  attributes: GameplayLevelResourceDefaults
  movementOverrides?: Partial<PlayerTuning>
  flatGround?: WorldFlatGroundProfile
  zones?: readonly WorldZoneDefinition[]
  pickups?: readonly GameplayPickupPlacement[]
  groundFeatures?: readonly GameplayGroundFeature[]
  encounters?: readonly GameplayEncounter[]
}>

const { world, player } = GAME_CONTENT_REGISTRY

/** The free sandbox and an authored example of restricted level progression. */
export const GAME_LEVEL_REGISTRY = {
  "ground-exploration": {
    id: "ground-exploration",
    label: "Ground exploration",
    biome: "caves",
    blocks: [
      VOXEL_BLOCK.AIR,
      VOXEL_BLOCK.STONE,
      VOXEL_BLOCK.BEDROCK,
      VOXEL_BLOCK.SAND,
      VOXEL_BLOCK.PLATFORM,
    ],
    movements: ["rolling", "jumping"],
    abilities: [],
    abilityUnlocks: { 2: ["enhanced-jump"] },
    attributes: player.levelOneResources,
    movementOverrides: {
      rollSpeed: 9,
      gravity: 24,
      jumpHeight: 1.25,
      allowDrops: false,
    },
    pickups: [
      {
        id: "ground-vitality-1",
        item: GAME_CONTENT_REGISTRY.pickups.vitality,
        tile: { tileX: 5, tileZ: -2 },
      },
      {
        id: "ground-stamina-1",
        item: GAME_CONTENT_REGISTRY.pickups.stamina,
        tile: { tileX: 4, tileZ: 0 },
      },
      {
        id: "ground-mana-1",
        item: GAME_CONTENT_REGISTRY.pickups.mana,
        tile: { tileX: 5, tileZ: 2 },
      },
      {
        id: "ground-soul-echo",
        item: GAME_CONTENT_REGISTRY.pickups.soulEcho,
        tile: { tileX: 8, tileZ: -3 },
      },
      {
        id: "ground-soul-silent",
        item: GAME_CONTENT_REGISTRY.pickups.soulResolve,
        tile: { tileX: 8, tileZ: 0 },
      },
      {
        id: "ground-soul-resolve",
        item: GAME_CONTENT_REGISTRY.pickups.soulResolve,
        tile: { tileX: 8, tileZ: 3 },
      },
    ],
    encounters: [
      {
        id: "ground-god",
        name: "World God Cube",
        tile: { tileX: 10, tileZ: 3 },
        radius: 2,
        color: "#e5d5a4",
        dialogues: GAME_GOD_DIALOGUES,
        lockedLine: "Our connection is too weak.",
      },
    ],
    groundFeatures: [
      {
        id: "ground-checkpoint",
        kind: "checkpoint",
        tile: { tileX: 11, tileZ: 0 },
        color: "#91c4bd",
      },
      {
        id: "ground-hazard-1",
        kind: "hazard",
        tile: { tileX: 12, tileZ: 0 },
        color: "#da8577",
        damage: 1,
      },
      {
        id: "ground-hazard-2",
        kind: "hazard",
        tile: { tileX: 13, tileZ: 0 },
        color: "#da8577",
        damage: 1,
      },
    ],
    zones: [
      {
        id: "awakening-site",
        name: "Awakening Site",
        description: "Every journey starts somewhere.",
        bounds: { minTileX: -4, maxTileX: 4, minTileZ: -4, maxTileZ: 4 },
        color: "#92b8a5",
      },
      {
        id: "threshold",
        name: "The Threshold",
        description: "A new place awaits your discovery.",
        bounds: { minTileX: 122, maxTileX: 134, minTileZ: -6, maxTileZ: 6 },
        color: "#d8c299",
      },
    ],
    flatGround: {
      bounds: {
        minTileX: -1000 / VOXEL_UNIT.tileSizeMeters,
        maxTileX: 1000 / VOXEL_UNIT.tileSizeMeters - 1,
        minTileZ: -1000 / VOXEL_UNIT.tileSizeMeters,
        maxTileZ: 1000 / VOXEL_UNIT.tileSizeMeters - 1,
      },
      spawn: { tileX: 0, tileZ: 0 },
      destination: { tileX: 128, tileZ: 0 },
      block: VOXEL_BLOCK.STONE,
      chunkRadius: 2,
      spawnPad: {
        radius: 1,
        block: VOXEL_BLOCK.PLATFORM,
        centerBlock: VOXEL_BLOCK.BEDROCK,
      },
    },
  },
  sandbox: {
    id: "sandbox",
    label: "Sandbox",
    biome: "forest",
    blocks: Object.values(world.blocks).map((block) => block.id),
    movements: Object.keys(player.movements) as PlayerMovementState[],
    abilities: Object.keys(player.abilities),
    attributes: {
      hp: player.attributes.hp.max,
      ep: player.attributes.ep.max,
      mp: player.attributes.mp.max,
    },
  },
  "desert-training": {
    id: "desert-training",
    label: "Desert training",
    biome: "desert",
    blocks: [VOXEL_BLOCK.AIR, VOXEL_BLOCK.SAND, VOXEL_BLOCK.STONE],
    movements: ["rolling"],
    abilities: ["shield"],
    attributes: { hp: 6, ep: 60, mp: 25 },
    movementOverrides: { rollSpeed: 3, allowDrops: true },
  },
} as const satisfies Record<string, GameLevelProfile>

export function gameLevelById(id: string): GameLevelProfile | undefined {
  return Object.values(GAME_LEVEL_REGISTRY).find((level) => level.id === id)
}
