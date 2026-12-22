import { ASSET_CATALOGUE_ENTRIES } from "@assets/catalogue"
import { ASSET_CASE_REGISTRY } from "@assets/showcase"
import {
  ABILITY_COMPOSITION_CONTRACTS,
  ABILITY_DEFINITION_BY_ID,
} from "@modules/abilities"
import {
  ENVIRONMENT_BIOME_BY_ID,
  ENVIRONMENT_DAYTIME_DEFAULT,
  ENVIRONMENT_STRUCTURE_TEMPLATES,
  ENVIRONMENT_WORLD_SIZE_PRESETS,
} from "@modules/environment"
import {
  GAMEPLAY_ELEMENT_BY_ID,
  GAMEPLAY_EP_DEFAULT_CURRENT,
  GAMEPLAY_EP_DEFAULT_MAX,
  GAMEPLAY_HP_DEFAULT_CURRENT,
  GAMEPLAY_HP_DEFAULT_MAX,
  GAMEPLAY_MP_DEFAULT_CURRENT,
  GAMEPLAY_MP_DEFAULT_MAX,
  GAMEPLAY_REGEN_DEFAULT,
  GAMEPLAY_SECONDARY_PROPERTIES_DEFAULT,
  GAMEPLAY_STATUS_EFFECT_BY_ID,
  type GameplayLevelResourceDefaults,
} from "@modules/gameplay"
import {
  PLAYER_MOTION_DEFAULTS,
  PLAYER_MOVEMENT_REGISTRY,
} from "@modules/player"
import { TERRAIN_PROFILES } from "@modules/terrain"
import {
  VOXEL_BLOCK_BY_ID,
  VOXEL_FACE_BY_ID,
  VOXEL_MATERIAL_BY_ID,
  VOXEL_UNIT,
} from "@modules/voxel"

import { GAME_PICKUP_REGISTRY } from "./game-pickup-registry"

/** Shared read-only registry of production domain definitions. No app state or copies of domain rules. */
export const GAME_CONTENT_REGISTRY = {
  assets: ASSET_CATALOGUE_ENTRIES,
  cases: ASSET_CASE_REGISTRY,
  pickups: GAME_PICKUP_REGISTRY,
  world: {
    blocks: VOXEL_BLOCK_BY_ID,
    materials: VOXEL_MATERIAL_BY_ID,
    faces: VOXEL_FACE_BY_ID,
    units: VOXEL_UNIT,
    biomes: ENVIRONMENT_BIOME_BY_ID,
    structures: ENVIRONMENT_STRUCTURE_TEMPLATES,
    terrain: TERRAIN_PROFILES,
    sizePresets: ENVIRONMENT_WORLD_SIZE_PRESETS,
    environment: ENVIRONMENT_DAYTIME_DEFAULT,
  },
  player: {
    movements: PLAYER_MOVEMENT_REGISTRY,
    movementDefaults: PLAYER_MOTION_DEFAULTS,
    levelOneResources: {
      hp: 5,
      ep: 24,
      mp: 12,
      initial: { hp: 2, ep: 10, mp: 0 },
      growthPerLevel: { hp: 1, ep: 4, mp: 2 },
      regen: { hpPerSecond: 0, epPerSecond: 0.25, mpPerSecond: 0 },
    } satisfies GameplayLevelResourceDefaults,
    attributes: {
      hp: {
        current: GAMEPLAY_HP_DEFAULT_CURRENT,
        max: GAMEPLAY_HP_DEFAULT_MAX,
      },
      ep: {
        current: GAMEPLAY_EP_DEFAULT_CURRENT,
        max: GAMEPLAY_EP_DEFAULT_MAX,
      },
      mp: {
        current: GAMEPLAY_MP_DEFAULT_CURRENT,
        max: GAMEPLAY_MP_DEFAULT_MAX,
      },
      regeneration: GAMEPLAY_REGEN_DEFAULT,
      properties: GAMEPLAY_SECONDARY_PROPERTIES_DEFAULT,
    },
    abilities: ABILITY_DEFINITION_BY_ID,
    compositions: ABILITY_COMPOSITION_CONTRACTS,
    elements: GAMEPLAY_ELEMENT_BY_ID,
    statusEffects: GAMEPLAY_STATUS_EFFECT_BY_ID,
  },
} as const
