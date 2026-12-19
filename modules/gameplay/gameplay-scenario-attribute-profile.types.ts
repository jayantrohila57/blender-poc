import type { GameplayElementId } from "@modules/gameplay/gameplay-element-id.types"
import type { GameplayEnergyActionId } from "@modules/gameplay/gameplay-player-attributes.constants"
import type {
  GameplayRegenConfig,
  GameplaySecondaryProperties,
} from "@modules/gameplay/gameplay-player-attributes.types"

export type GameplayScenarioPoolConfig = Readonly<{
  current?: number
  max?: number
}>

export type GameplayScenarioCompletionReward = Readonly<{
  rewardId: string
  xp?: number
  soulPoints?: number
}>

export type GameplayScenarioAttributeProfile = Readonly<{
  hp?: GameplayScenarioPoolConfig
  ep?: GameplayScenarioPoolConfig
  mp?: GameplayScenarioPoolConfig
  soulPoints?: number
  xpTotal?: number
  regen?: Partial<GameplayRegenConfig>
  propertiesBase?: Partial<GameplaySecondaryProperties>
  energyCosts?: Partial<Record<GameplayEnergyActionId, number>>
  elementPatches?: readonly Readonly<{
    elementId: GameplayElementId
    points?: number
    affinity?: number
  }>[]
  startupStatusEffects?: readonly Readonly<{
    effectId: string
    durationSeconds?: number | null
    stacks?: number
  }>[]
  completionRewards?: readonly GameplayScenarioCompletionReward[]
}>
