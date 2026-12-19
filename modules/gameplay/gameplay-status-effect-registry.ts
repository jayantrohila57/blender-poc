import type { GameplaySecondaryProperties } from "@modules/gameplay/gameplay-player-attributes.types"

export type GameplayStatusEffectRefreshPolicy =
  "refresh_duration" | "add_stack" | "ignore"

export type GameplayStatusEffectDefinition = Readonly<{
  id: string
  label: string
  polarity: "positive" | "negative"
  stackLimit: number
  refreshPolicy: GameplayStatusEffectRefreshPolicy
  blocksEnergyActions?: boolean
  propertyDeltas?: Partial<GameplaySecondaryProperties>
  hpRegenMultiplier?: number
  epRegenMultiplier?: number
  mpRegenMultiplier?: number
  periodicIntervalSeconds?: number
  periodicHpDelta?: number
  periodicEpDelta?: number
  periodicMpDelta?: number
  grantsImmunityTo?: readonly string[]
}>

const DEFINITIONS: readonly GameplayStatusEffectDefinition[] = [
  {
    id: "exhausted",
    label: "Exhausted",
    polarity: "negative",
    stackLimit: 1,
    refreshPolicy: "ignore",
    blocksEnergyActions: true,
    propertyDeltas: { movementSpeed: -0.35 },
    epRegenMultiplier: 0.4,
  },
  {
    id: "slowed",
    label: "Slowed",
    polarity: "negative",
    stackLimit: 3,
    refreshPolicy: "refresh_duration",
    propertyDeltas: { movementSpeed: -0.15 },
  },
  {
    id: "regeneration",
    label: "Regeneration",
    polarity: "positive",
    stackLimit: 1,
    refreshPolicy: "refresh_duration",
    periodicIntervalSeconds: 1,
    periodicHpDelta: 1,
  },
  {
    id: "energy_recovery",
    label: "Energy recovery",
    polarity: "positive",
    stackLimit: 1,
    refreshPolicy: "refresh_duration",
    periodicIntervalSeconds: 1,
    periodicEpDelta: 4,
  },
  {
    id: "ability_ward",
    label: "Warded",
    polarity: "positive",
    stackLimit: 1,
    refreshPolicy: "refresh_duration",
    propertyDeltas: { physicalResistance: 0.35 },
  },
]

export const GAMEPLAY_STATUS_EFFECT_BY_ID: Readonly<
  Record<string, GameplayStatusEffectDefinition>
> = Object.fromEntries(DEFINITIONS.map((entry) => [entry.id, entry]))
