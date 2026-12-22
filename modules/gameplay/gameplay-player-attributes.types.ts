import type { GameplayElementId } from "@modules/gameplay/gameplay-element-id.types"
import type { GameplayElementProgress } from "@modules/gameplay/gameplay-element-registry"

export type GameplayResourcePool = Readonly<{
  current: number
  max: number
}>

/** Level policy sets maximums, optional birth values and regeneration. */
export type GameplayLevelResourceDefaults = Readonly<{
  hp: number
  ep: number
  mp: number
  initial?: Readonly<{ hp: number; ep: number; mp: number }>
  growthPerLevel?: Readonly<{ hp: number; ep: number; mp: number }>
  regen?: Partial<GameplayRegenConfig>
}>

export type GameplaySecondaryProperties = Readonly<{
  movementSpeed: number
  acceleration: number
  jumpHeight: number
  jumpDistance: number
  strength: number
  mass: number
  pushCapacity: number
  pullCapacity: number
  carryCapacity: number
  interactionRange: number
  oxygenCapacity: number
  heatResistance: number
  coldResistance: number
  physicalResistance: number
  elementalResistance: number
  hpRegen: number
  epRegen: number
  mpRegen: number
  abilityCostMultiplier: number
  abilityDurationMultiplier: number
  abilityRangeMultiplier: number
  abilityCooldownMultiplier: number
}>

export type GameplayRegenConfig = Readonly<{
  hpPerSecond: number
  epPerSecond: number
  mpPerSecond: number
  hpDelayAfterDamageSeconds: number
}>

export type GameplayStatusEffectPolarity = "positive" | "negative"

export type GameplayStatusEffectInstance = Readonly<{
  instanceId: string
  effectId: string
  label: string
  polarity: GameplayStatusEffectPolarity
  stacks: number
  expiresAtMs: number | null
}>

export type GameplayAttributeModifier = Readonly<{
  id: string
  label: string
  expiresAtMs: number | null
  propertyDeltas: Partial<GameplaySecondaryProperties>
  hpRegenMultiplier: number
  epRegenMultiplier: number
  mpRegenMultiplier: number
}>

export type GameplayElementState = Readonly<
  Record<GameplayElementId, GameplayElementProgress>
>

export type GameplayPlayerAttributesState = Readonly<{
  sessionGeneration: number | null
  hp: GameplayResourcePool
  ep: GameplayResourcePool
  mp: GameplayResourcePool
  xpTotal: number
  level: number
  soulPoints: number
  regen: GameplayRegenConfig
  propertiesBase: GameplaySecondaryProperties
  modifiers: readonly GameplayAttributeModifier[]
  statusEffects: readonly GameplayStatusEffectInstance[]
  elements: GameplayElementState
  grantedRewardIds: Readonly<Record<string, true>>
  lastDamageAtMs: number | null
  lifecycle: "alive" | "dead"
  nextStatusInstanceId: number
}>

export type GameplayPlayerAttributesSnapshot = Readonly<{
  hp: GameplayResourcePool
  ep: GameplayResourcePool
  mp: GameplayResourcePool
  xpTotal: number
  level: number
  soulPoints: number
  xpLevelStart: number
  xpLevelNext: number
  propertiesResolved: GameplaySecondaryProperties
  regenResolved: GameplayRegenConfig
  statusEffects: readonly GameplayStatusEffectInstance[]
  elements: GameplayElementState
  lifecycle: "alive" | "dead"
}>
