import type {
  EnvironmentBiomeId,
  EnvironmentDecorationPlacement,
  EnvironmentLightShaft,
} from "@modules/environment"
import type {
  GameplayEncounter,
  GameplayGroundFeature,
  GameplayLevelResourceDefaults,
  GameplayObjectiveDefinition,
  GameplayPickupPlacement,
} from "@modules/gameplay"
import type { PlayerMovementState, PlayerTuning } from "@modules/player"
import { VOXEL_BLOCK, VOXEL_UNIT, type VoxelBlockId } from "@modules/voxel"
import type {
  WorldFlatGroundProfile,
  WorldZoneDefinition,
} from "@modules/world"
import {
  AWAKENING_CAVE_DECORATIONS,
  AWAKENING_CAVE_GROUND,
  AWAKENING_CAVE_LIGHT_SHAFTS,
  AWAKENING_CAVE_ZONES,
} from "./game-cave-registry"
import { GAME_CONTENT_REGISTRY } from "./game-content-registry"
import {
  AWAKENING_CHAPTER_JOURNEY,
  AWAKENING_STORY,
  GAME_GOD_DIALOGUES,
} from "./game-encounter-registry"
import {
  FIRST_VALLEY_DIALOGUES,
  FIRST_VALLEY_GROUND,
  FIRST_VALLEY_OBJECTIVE,
  FIRST_VALLEY_ZONES,
} from "./game-valley-registry"

/** Level authoring data; mandatory recovery/gravity states are not user-selectable abilities. */
export type GameLevelProfile = Readonly<{
  id: string
  label: string
  chapter?: Readonly<{
    number: number
    title: string
    ending: string
    nextLevelId?: string
    nextLabel?: string
    journey?: Readonly<{
      introductionFlag: string
      revelationFlag: string
      fragmentRewardIds: readonly string[]
      minimumLevel: number
      introduction: Readonly<{ title: string; hint: string }>
      exploration: Readonly<{ title: string; hint: string }>
      revelation: Readonly<{ title: string; hint: string }>
      exit: Readonly<{ title: string; hint: string }>
    }>
  }>
  biome: EnvironmentBiomeId
  decorations?: readonly EnvironmentDecorationPlacement[]
  lightShafts?: readonly EnvironmentLightShaft[]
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
  objectives?: readonly GameplayObjectiveDefinition[]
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
  "awakening-cave": {
    id: "awakening-cave",
    label: "The Awakening",
    chapter: {
      number: 1,
      title: "The Threshold",
      ending:
        "You have uncovered enough to leave the cave. The world beyond awaits.",
      nextLevelId: "first-valley",
      nextLabel: "Step outside",
      journey: AWAKENING_CHAPTER_JOURNEY,
    },
    biome: "caves",
    blocks: [
      VOXEL_BLOCK.AIR,
      VOXEL_BLOCK.STONE,
      VOXEL_BLOCK.BEDROCK,
      VOXEL_BLOCK.SAND,
      VOXEL_BLOCK.PLATFORM,
      VOXEL_BLOCK.DIRT,
      VOXEL_BLOCK.MUD,
      VOXEL_BLOCK.GRASS,
      VOXEL_BLOCK.WATER,
      VOXEL_BLOCK.GLASS,
    ],
    movements: ["rolling", "jumping"],
    abilities: [],
    abilityUnlocks: { 2: ["enhanced-jump"] },
    attributes: player.levelOneResources,
    movementOverrides: {
      rollSpeed: 9,
      gravity: 24,
      jumpHeight: 1.25,
      allowDrops: true,
    },
    flatGround: AWAKENING_CAVE_GROUND,
    objectives: [
      {
        id: "cave-threshold",
        kind: "reach_tile",
        title: "Reach the Threshold",
        requiredFlag: AWAKENING_STORY.revelation,
        tile: AWAKENING_CAVE_GROUND.destination,
      },
    ],
    decorations: AWAKENING_CAVE_DECORATIONS,
    lightShafts: AWAKENING_CAVE_LIGHT_SHAFTS,
    zones: AWAKENING_CAVE_ZONES,
    pickups: [
      {
        id: "cave-vitality",
        item: GAME_CONTENT_REGISTRY.pickups.vitality,
        tile: { tileX: 5, tileZ: -2 },
      },
      {
        id: "cave-stamina",
        item: GAME_CONTENT_REGISTRY.pickups.stamina,
        tile: { tileX: -5, tileZ: 3 },
      },
      {
        id: "cave-mana",
        item: GAME_CONTENT_REGISTRY.pickups.mana,
        tile: { tileX: 5, tileZ: 2 },
      },
      {
        id: AWAKENING_STORY.fragments[0],
        item: GAME_CONTENT_REGISTRY.pickups.soulEcho,
        tile: { tileX: -98, tileZ: -55 },
      },
      {
        id: AWAKENING_STORY.fragments[2],
        item: GAME_CONTENT_REGISTRY.pickups.soulResolve,
        tile: { tileX: -53, tileZ: 68 },
      },
      {
        id: AWAKENING_STORY.fragments[1],
        item: GAME_CONTENT_REGISTRY.pickups.soulResolve,
        tile: { tileX: 10, tileZ: -81 },
      },
    ],
    groundFeatures: [
      {
        id: "cave-awakening-checkpoint",
        kind: "checkpoint",
        tile: { tileX: 0, tileZ: 4 },
        color: "#91c4bd",
        springShape: "compact",
      },
      {
        id: "cave-hall-checkpoint",
        kind: "checkpoint",
        tile: { tileX: 14, tileZ: 0 },
        color: "#91c4bd",
      },
      {
        id: "cave-shrine-checkpoint",
        kind: "checkpoint",
        tile: { tileX: 33, tileZ: 0 },
        color: "#91c4bd",
      },
      {
        id: "cave-ravine-checkpoint",
        kind: "checkpoint",
        tile: { tileX: -75, tileZ: -25 },
        color: "#91c4bd",
      },
      {
        id: "cave-lake-checkpoint",
        kind: "checkpoint",
        tile: { tileX: -43, tileZ: 27 },
        color: "#91c4bd",
      },
      {
        id: "cave-fault-checkpoint",
        kind: "checkpoint",
        tile: { tileX: 15, tileZ: -38 },
        color: "#91c4bd",
      },
      {
        id: "cave-crystal-spring",
        kind: "checkpoint",
        tile: { tileX: -98, tileZ: -53 },
        color: "#98dceb",
        springShape: "wide",
      },
      {
        id: "cave-bank-spring",
        kind: "checkpoint",
        tile: { tileX: -54, tileZ: 47 },
        color: "#98dceb",
        springShape: "compact",
      },
      {
        id: "cave-grotto-spring",
        kind: "checkpoint",
        tile: { tileX: 12, tileZ: 55 },
        color: "#98dceb",
        springShape: "wide",
      },
      {
        id: "cave-crystal-hazard",
        kind: "hazard",
        tile: { tileX: 12, tileZ: -80 },
        color: "#da8577",
        damage: 1,
      },
    ],
    encounters: [
      {
        id: "cave-god-awakening",
        name: "World God Cube",
        tile: { tileX: 0, tileZ: -3 },
        radius: 3,
        color: "#e5d5a4",
        dialogues: [GAME_GOD_DIALOGUES[0]],
        lockedLine: "Our connection is too weak.",
      },
      {
        id: "cave-god-shrine",
        name: "World God Cube",
        tile: { tileX: 33, tileZ: -2 },
        radius: 3,
        color: "#e5d5a4",
        dialogues: [GAME_GOD_DIALOGUES[1]],
        lockedLine:
          "Our connection is not yet strong enough. Gather all three soul fragments and return at Level 2. If we have not spoken before, meet me where you first awakened.",
      },
    ],
  },
  "first-valley": {
    id: "first-valley",
    label: "The First Valley",
    chapter: {
      number: 2,
      title: "The Quiet Clearing",
      ending:
        "You crossed the river, restored your divine connection, and discovered the valley’s landmark. Your journey continues beyond this clearing.",
    },
    biome: "valleys",
    blocks: [
      VOXEL_BLOCK.AIR,
      VOXEL_BLOCK.GRASS,
      VOXEL_BLOCK.STONE,
      VOXEL_BLOCK.BEDROCK,
      VOXEL_BLOCK.SAND,
      VOXEL_BLOCK.PLATFORM,
      VOXEL_BLOCK.WOOD,
      VOXEL_BLOCK.LEAVES,
      VOXEL_BLOCK.WATER,
      VOXEL_BLOCK.MUD,
    ],
    movements: ["rolling", "jumping"],
    abilities: [],
    abilityUnlocks: { 2: ["enhanced-jump"], 3: ["strength-surge"] },
    attributes: player.levelOneResources,
    movementOverrides: {
      rollSpeed: 9,
      gravity: 24,
      jumpHeight: 1.25,
      allowDrops: false,
    },
    flatGround: FIRST_VALLEY_GROUND,
    zones: FIRST_VALLEY_ZONES,
    objectives: [FIRST_VALLEY_OBJECTIVE],
    encounters: [
      {
        id: "valley-god",
        name: "World God Cube",
        tile: { tileX: 125, tileZ: -3 },
        radius: 3,
        color: "#e5d5a4",
        dialogues: FIRST_VALLEY_DIALOGUES,
        lockedLine:
          "Our connection remains weak. Explore the valley and gather fragments until you reach Level 3.",
      },
    ],
    pickups: [
      {
        id: "valley-vitality",
        item: GAME_CONTENT_REGISTRY.pickups.vitality,
        tile: { tileX: 56, tileZ: 2 },
      },
      {
        id: "valley-stamina",
        item: GAME_CONTENT_REGISTRY.pickups.stamina,
        tile: { tileX: 75, tileZ: -4 },
      },
      {
        id: "valley-mana",
        item: GAME_CONTENT_REGISTRY.pickups.mana,
        tile: { tileX: 84, tileZ: 4 },
      },
      {
        id: "valley-soul-1",
        item: GAME_CONTENT_REGISTRY.pickups.soulEcho,
        tile: { tileX: 72, tileZ: 6 },
      },
      {
        id: "valley-soul-2",
        item: GAME_CONTENT_REGISTRY.pickups.soulResolve,
        tile: { tileX: 92, tileZ: -7 },
      },
      {
        id: "valley-soul-3",
        item: GAME_CONTENT_REGISTRY.pickups.soulResolve,
        tile: { tileX: 85, tileZ: -9 },
      },
      {
        id: "valley-soul-4",
        item: GAME_CONTENT_REGISTRY.pickups.soulResolve,
        tile: { tileX: 109, tileZ: 3 },
      },
      {
        id: "valley-soul-5",
        item: GAME_CONTENT_REGISTRY.pickups.soulEcho,
        tile: { tileX: 116, tileZ: -7 },
      },
      {
        id: "valley-soul-west-ridge",
        item: GAME_CONTENT_REGISTRY.pickups.soulEcho,
        tile: { tileX: 69, tileZ: -12 },
      },
      {
        id: "valley-soul-south-bank",
        item: GAME_CONTENT_REGISTRY.pickups.soulEcho,
        tile: { tileX: 93, tileZ: 13 },
      },
      {
        id: "valley-soul-grove",
        item: GAME_CONTENT_REGISTRY.pickups.soulResolve,
        tile: { tileX: 119, tileZ: 12 },
      },
      {
        id: "valley-vitality-east",
        item: GAME_CONTENT_REGISTRY.pickups.vitality,
        tile: { tileX: 105, tileZ: -8 },
      },
      {
        id: "valley-mana-east",
        item: GAME_CONTENT_REGISTRY.pickups.mana,
        tile: { tileX: 112, tileZ: -7 },
      },
    ],
    groundFeatures: [
      {
        id: "valley-checkpoint",
        kind: "checkpoint",
        tile: { tileX: 53, tileZ: 0 },
        color: "#91c4bd",
        springShape: "compact",
      },
      {
        id: "valley-river-checkpoint",
        kind: "checkpoint",
        tile: { tileX: 94, tileZ: -9 },
        color: "#91c4bd",
      },
      {
        id: "valley-clearing-checkpoint",
        kind: "checkpoint",
        tile: { tileX: 124, tileZ: 0 },
        color: "#91c4bd",
      },
      {
        id: "valley-sharp-rocks",
        kind: "hazard",
        tile: { tileX: 82, tileZ: -10 },
        color: "#da8577",
        damage: 1,
      },
    ],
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
