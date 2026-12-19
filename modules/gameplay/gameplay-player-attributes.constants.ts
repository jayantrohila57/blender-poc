import type { GameplayRegenConfig } from "@modules/gameplay/gameplay-player-attributes.types"

export const GAMEPLAY_HP_DEFAULT_MAX = 10
export const GAMEPLAY_HP_DEFAULT_CURRENT = 10

export const GAMEPLAY_EP_DEFAULT_MAX = 100
export const GAMEPLAY_EP_DEFAULT_CURRENT = 100

export const GAMEPLAY_MP_DEFAULT_MAX = 50
export const GAMEPLAY_MP_DEFAULT_CURRENT = 50

export const GAMEPLAY_SOUL_POINTS_DEFAULT = 0
export const GAMEPLAY_XP_DEFAULT = 0
export const GAMEPLAY_LEVEL_DEFAULT = 1

/** Cumulative XP required to reach each level index (level 1 => 0). */
export const GAMEPLAY_XP_LEVEL_THRESHOLDS: readonly number[] = [
  0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200,
]

export const GAMEPLAY_REGEN_DEFAULT: GameplayRegenConfig = {
  hpPerSecond: 1.5,
  epPerSecond: 12,
  mpPerSecond: 8,
  hpDelayAfterDamageSeconds: 4,
}

export const GAMEPLAY_ENERGY_ACTION_COSTS = {
  jump: 8,
  swimBurst: 5,
  placeBlock: 3,
  constructBlock: 5,
  breakBlock: 2,
  pushCrate: 4,
  pullCrate: 4,
} as const

export type GameplayEnergyActionId = keyof typeof GAMEPLAY_ENERGY_ACTION_COSTS

/** @deprecated Use attribute defaults; kept for hazard scenarios that referenced 3 HP. */
export const GAMEPLAY_HEALTH_DEFAULT = GAMEPLAY_HP_DEFAULT_CURRENT

export const GAMEPLAY_SECONDARY_PROPERTIES_DEFAULT = {
  movementSpeed: 1,
  acceleration: 1,
  jumpHeight: 1,
  jumpDistance: 1,
  strength: 1,
  mass: 1,
  pushCapacity: 1,
  pullCapacity: 1,
  carryCapacity: 1,
  interactionRange: 1,
  oxygenCapacity: 1,
  heatResistance: 0,
  coldResistance: 0,
  physicalResistance: 0,
  elementalResistance: 0,
  hpRegen: 1,
  epRegen: 1,
  mpRegen: 1,
  abilityCostMultiplier: 1,
  abilityDurationMultiplier: 1,
  abilityRangeMultiplier: 1,
  abilityCooldownMultiplier: 1,
} as const
