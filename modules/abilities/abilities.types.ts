import type { GameplayElementId } from "@modules/gameplay/gameplay-element-id.types"
import type { VoxelTileCoord } from "@modules/voxel"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"

export type AbilityCategory =
  | "physical"
  | "elemental"
  | "utility"
  | "passive"
  | "combined"

export type AbilityTargetingMode =
  | "self"
  | "direction"
  | "tile"
  | "entity"
  | "area"

export type AbilityResourceCosts = Readonly<{
  hp?: number
  ep?: number
  mp?: number
  soulPoints?: number
  elementPoints?: Partial<Record<GameplayElementId, number>>
}>

export type AbilityUnlockRequirements = Readonly<{
  soulPoints?: number
  level?: number
  prerequisiteAbilityIds?: readonly string[]
}>

export type AbilityActivationConditions = Readonly<{
  grounded?: boolean
  notGrounded?: boolean
  minHpPercent?: number
  maxHpPercent?: number
  requiresEquipped?: boolean
}>

export type AbilityEffectKind =
  | "heal"
  | "dash_slide"
  | "apply_status"
  | "apply_modifier"
  | "enhanced_jump_buff"

export type AbilityEffectSpec = Readonly<{
  kind: AbilityEffectKind
  /** Heal amount */
  amount?: number
  /** Dash tiles along direction */
  slideTiles?: number
  statusEffectId?: string
  statusDurationSeconds?: number | null
  modifierLabel?: string
  propertyDeltas?: Readonly<Record<string, number>>
  modifierDurationSeconds?: number | null
}>

export type AbilityDefinition = Readonly<{
  id: string
  label: string
  description: string
  category: AbilityCategory
  elementIds: readonly GameplayElementId[]
  targeting: AbilityTargetingMode
  rangeTiles: number
  resourceCosts: AbilityResourceCosts
  cooldownSeconds: number
  durationSeconds: number | null
  maxCharges: number | null
  chargeRechargeSeconds: number | null
  unlock: AbilityUnlockRequirements
  activation: AbilityActivationConditions
  effects: readonly AbilityEffectSpec[]
  /** Tags for future composition matrix validation */
  compositionTags: readonly string[]
  interruptible: boolean
  cancellable: boolean
}>

export type AbilityActivationContext = Readonly<{
  abilityId: string
  direction: PlayerInputDirection | null
  targetTile: VoxelTileCoord | null
  atMs: number
}>

export type AbilityActivateResult =
  | Readonly<{ ok: true; detail: string }>
  | Readonly<{ ok: false; reason: string }>

export type AbilityActiveInstance = Readonly<{
  instanceId: string
  abilityId: string
  startedAtMs: number
  endsAtMs: number | null
  modifierIds: readonly string[]
  statusEffectIds: readonly string[]
}>

export type AbilityRuntimeState = Readonly<{
  sessionGeneration: number | null
  unlockedIds: ReadonlySet<string>
  equippedIds: readonly string[]
  cooldownEndsAtMs: Readonly<Record<string, number>>
  charges: Readonly<Record<string, number>>
  active: readonly AbilityActiveInstance[]
  nextInstanceId: number
  lastDiagnostics: AbilityDiagnosticEntry | null
}>

export type AbilityDiagnosticEntry = Readonly<{
  atMs: number
  abilityId: string
  phase: "validate" | "execute" | "commit" | "complete" | "fail" | "cancel"
  detail: string
}>

/** Future combined-ability recipes reference base ability ids + delivery tags. */
export type AbilityCompositionContract = Readonly<{
  recipeId: string
  baseAbilityIds: readonly string[]
  deliveryTag: string
  effectTags: readonly string[]
  maxChainDepth: number
}>

export type AbilitySessionDocumentV1 = Readonly<{
  version: 1
  unlockedIds: readonly string[]
  equippedIds: readonly string[]
  charges: Readonly<Record<string, number>>
}>