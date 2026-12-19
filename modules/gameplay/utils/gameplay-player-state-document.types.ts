import type {
  GameplayAttributeModifier,
  GameplayElementState,
  GameplayPlayerAttributesState,
  GameplayRegenConfig,
  GameplayResourcePool,
  GameplaySecondaryProperties,
  GameplayStatusEffectInstance,
} from "@modules/gameplay/gameplay-player-attributes.types"

export const GAMEPLAY_PLAYER_STATE_DOCUMENT_VERSION = 1 as const

export type GameplayPlayerStateDocumentV1 = Readonly<{
  version: typeof GAMEPLAY_PLAYER_STATE_DOCUMENT_VERSION
  progression: Readonly<{
    xpTotal: number
    level: number
    soulPoints: number
    elements: GameplayElementState
    grantedRewardIds: Readonly<Record<string, true>>
    propertiesBase: GameplaySecondaryProperties
  }>
  session: Readonly<{
    hp: GameplayResourcePool
    ep: GameplayResourcePool
    mp: GameplayResourcePool
    regen: GameplayRegenConfig
    modifiers: readonly GameplayAttributeModifier[]
    statusEffects: readonly GameplayStatusEffectInstance[]
    lastDamageAtMs: number | null
    lifecycle: GameplayPlayerAttributesState["lifecycle"]
    nextStatusInstanceId: number
  }>
}>
