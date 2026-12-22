import type { GameplayElementId } from "@modules/gameplay/gameplay-element-id.types"
import type { GameplayElementProgress } from "@modules/gameplay/gameplay-element-registry"
import type {
  GameplayAttributeModifier,
  GameplayPlayerAttributesSnapshot,
  GameplayRegenConfig,
  GameplayResourcePool,
  GameplaySecondaryProperties,
  GameplayStatusEffectInstance,
} from "@modules/gameplay/gameplay-player-attributes.types"
import {
  gameplayGetLevelResourceDefaults,
  gameplayPlayerAttributesInitialState,
  gameplayResolveResourceCapacity,
  useGameplayPlayerAttributes,
} from "@modules/gameplay/stores/gameplay-player-attributes-store"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import {
  gameplayAttributesResolveSnapshot,
  gameplayLevelFromXp,
} from "@modules/gameplay/utils/gameplay-player-attributes-resolve"
import { gameplayApplyStatusEffect } from "@modules/gameplay/utils/gameplay-status-effect-apply"

function clampResource(
  pool: GameplayResourcePool,
  current: number
): GameplayResourcePool {
  const max = Math.max(0, pool.max)
  return { max, current: Math.min(max, Math.max(0, current)) }
}

function publishResource(
  kind:
    | "health.changed"
    | "energy.changed"
    | "mana.changed"
    | "experience.gained"
    | "soul_points.gained"
    | "soul_points.spent",
  detail: string,
  amount?: number
): void {
  gameplayPublish({ kind, detail, amount })
}

export function gameplayAttributesPeekSnapshot(): GameplayPlayerAttributesSnapshot {
  return gameplayAttributesResolveSnapshot(
    useGameplayPlayerAttributes.getState()
  )
}

export function gameplayAttributesSubscribe(listener: () => void): () => void {
  return useGameplayPlayerAttributes.subscribe(listener)
}

function setPool(
  key: "hp" | "ep" | "mp",
  pool: GameplayResourcePool,
  eventKind: "health.changed" | "energy.changed" | "mana.changed",
  detail: string,
  delta: number
): void {
  useGameplayPlayerAttributes.setState({ [key]: pool })
  publishResource(eventKind, detail, delta)
}

export function gameplayAttributesSetPoolMax(
  key: "hp" | "ep" | "mp",
  max: number
): void {
  const state = useGameplayPlayerAttributes.getState()
  const pool = clampResource({ ...state[key], max }, state[key].current)
  useGameplayPlayerAttributes.setState({ [key]: pool })
}

export function gameplayAttributesSetPoolCurrent(
  key: "hp" | "ep" | "mp",
  current: number,
  reason: string
): void {
  const state = useGameplayPlayerAttributes.getState()
  const before = state[key].current
  const pool = clampResource(state[key], current)
  const delta = pool.current - before
  if (delta === 0) return
  const eventKind =
    key === "hp"
      ? "health.changed"
      : key === "ep"
        ? "energy.changed"
        : "mana.changed"
  setPool(key, pool, eventKind, reason, delta)
}

export function gameplayAttributesApplyDamage(
  amount: number,
  reason: string
): boolean {
  if (amount <= 0) return false
  const state = useGameplayPlayerAttributes.getState()
  if (state.lifecycle === "dead") return false
  const resistance = Math.min(
    0.9,
    Math.max(
      0,
      gameplayAttributesResolveSnapshot(state).propertiesResolved
        .physicalResistance
    )
  )
  const mitigated = Math.max(0.1, amount * (1 - resistance))
  const dealt = Math.max(1, Math.round(mitigated))
  const next = state.hp.current - dealt
  useGameplayPlayerAttributes.setState({
    lastDamageAtMs: Date.now(),
    hp: clampResource(state.hp, next),
  })
  publishResource("health.changed", reason, -dealt)
  gameplayPublish({ kind: "player.damaged", detail: reason, amount: dealt })
  if (next <= 0) {
    useGameplayPlayerAttributes.setState({
      lifecycle: "dead",
      hp: clampResource(state.hp, 0),
      modifiers: [],
      statusEffects: state.statusEffects.filter(
        (entry) => entry.expiresAtMs === null
      ),
    })
    gameplayPublish({ kind: "player.died", detail: reason })
    return true
  }
  return false
}

export function gameplayAttributesHeal(amount: number, reason: string): void {
  if (amount <= 0) return
  const state = useGameplayPlayerAttributes.getState()
  gameplayAttributesSetPoolCurrent("hp", state.hp.current + amount, reason)
  gameplayPublish({ kind: "player.healed", detail: reason, amount })
}

export function gameplayAttributesConsumeEnergy(
  amount: number,
  reason: string
): boolean {
  if (amount <= 0) return true
  const state = useGameplayPlayerAttributes.getState()
  if (state.ep.current < amount) {
    gameplayPublish({ kind: "ability.failed", detail: `energy:${reason}` })
    return false
  }
  gameplayAttributesSetPoolCurrent("ep", state.ep.current - amount, reason)
  if (useGameplayPlayerAttributes.getState().ep.current === 0) {
    gameplayApplyExhausted()
  }
  return true
}

export function gameplayAttributesRestoreEnergy(
  amount: number,
  reason: string
): void {
  if (amount <= 0) return
  const state = useGameplayPlayerAttributes.getState()
  gameplayAttributesSetPoolCurrent("ep", state.ep.current + amount, reason)
  gameplayClearExhaustedIfRecovered()
}

export function gameplayAttributesConsumeMana(
  amount: number,
  reason: string
): boolean {
  if (amount <= 0) return true
  const state = useGameplayPlayerAttributes.getState()
  if (state.mp.current < amount) {
    gameplayPublish({ kind: "ability.failed", detail: `mana:${reason}` })
    return false
  }
  gameplayAttributesSetPoolCurrent("mp", state.mp.current - amount, reason)
  return true
}

export function gameplayAttributesRestoreMana(
  amount: number,
  reason: string
): void {
  if (amount <= 0) return
  const state = useGameplayPlayerAttributes.getState()
  gameplayAttributesSetPoolCurrent("mp", state.mp.current + amount, reason)
}

export function gameplayAttributesGrantXp(
  amount: number,
  rewardId: string,
  reason: string
): boolean {
  if (amount <= 0) return false
  const state = useGameplayPlayerAttributes.getState()
  if (state.grantedRewardIds[rewardId]) return false
  const xpTotal = state.xpTotal + amount
  const level = gameplayLevelFromXp(xpTotal)
  useGameplayPlayerAttributes.setState({
    ...gameplayResolveResourceCapacity(state, level),
    xpTotal,
    level,
    grantedRewardIds: { ...state.grantedRewardIds, [rewardId]: true },
  })
  publishResource("experience.gained", reason, amount)
  if (level > state.level) {
    gameplayPublish({
      kind: "player.level.increased",
      detail: String(level),
      amount: level,
    })
  }
  return true
}

export function gameplayAttributesGrantSoulPoints(
  amount: number,
  rewardId: string | null,
  reason: string
): boolean {
  if (amount <= 0) return false
  const state = useGameplayPlayerAttributes.getState()
  if (rewardId && state.grantedRewardIds[rewardId]) return false
  useGameplayPlayerAttributes.setState({
    soulPoints: state.soulPoints + amount,
    grantedRewardIds: rewardId
      ? { ...state.grantedRewardIds, [rewardId]: true }
      : state.grantedRewardIds,
  })
  publishResource("soul_points.gained", reason, amount)
  return true
}

export function gameplayAttributesSpendSoulPoints(
  amount: number,
  reason: string
): boolean {
  if (amount <= 0) return true
  const state = useGameplayPlayerAttributes.getState()
  if (state.soulPoints < amount) return false
  useGameplayPlayerAttributes.setState({
    soulPoints: state.soulPoints - amount,
  })
  publishResource("soul_points.spent", reason, amount)
  return true
}

export function gameplayAttributesModifyElement(
  elementId: GameplayElementId,
  patch: Partial<GameplayElementProgress>,
  reason: string
): void {
  const state = useGameplayPlayerAttributes.getState()
  const current = state.elements[elementId]
  const next: GameplayElementProgress = {
    points: Math.max(0, patch.points ?? current.points),
    affinity: patch.affinity ?? current.affinity,
    mastery: patch.mastery ?? current.mastery,
    resistance: patch.resistance ?? current.resistance,
    weakness: patch.weakness ?? current.weakness,
  }
  useGameplayPlayerAttributes.setState({
    elements: { ...state.elements, [elementId]: next },
  })
  gameplayPublish({
    kind: "elemental.points.gained",
    detail: `${elementId}:${reason}`,
    amount: patch.points,
  })
}

export function gameplayAttributesSetRegen(
  config: Partial<GameplayRegenConfig>
): void {
  const state = useGameplayPlayerAttributes.getState()
  useGameplayPlayerAttributes.setState({
    regen: { ...state.regen, ...config },
  })
}

export function gameplayAttributesSetPropertiesBase(
  patch: Partial<GameplaySecondaryProperties>
): void {
  const state = useGameplayPlayerAttributes.getState()
  useGameplayPlayerAttributes.setState({
    propertiesBase: { ...state.propertiesBase, ...patch },
  })
}

export function gameplayAttributesAddModifier(
  modifier: Omit<GameplayAttributeModifier, "id"> & { id?: string }
): string {
  const state = useGameplayPlayerAttributes.getState()
  const id = modifier.id ?? `mod-${state.modifiers.length + 1}`
  const entry: GameplayAttributeModifier = {
    id,
    label: modifier.label,
    expiresAtMs: modifier.expiresAtMs,
    propertyDeltas: modifier.propertyDeltas,
    hpRegenMultiplier: modifier.hpRegenMultiplier ?? 1,
    epRegenMultiplier: modifier.epRegenMultiplier ?? 1,
    mpRegenMultiplier: modifier.mpRegenMultiplier ?? 1,
  }
  useGameplayPlayerAttributes.setState({
    modifiers: [...state.modifiers, entry],
  })
  return id
}

export function gameplayAttributesRemoveModifier(id: string): void {
  const state = useGameplayPlayerAttributes.getState()
  useGameplayPlayerAttributes.setState({
    modifiers: state.modifiers.filter((entry) => entry.id !== id),
  })
}

function gameplayApplyExhausted(): void {
  const state = useGameplayPlayerAttributes.getState()
  if (state.statusEffects.some((entry) => entry.effectId === "exhausted"))
    return
  gameplayAttributesAddStatusEffect({
    effectId: "exhausted",
    label: "Exhausted",
    polarity: "negative",
    stacks: 1,
    durationSeconds: null,
  })
  gameplayPublish({ kind: "player.exhausted", detail: "ep" })
}

function gameplayClearExhaustedIfRecovered(): void {
  const state = useGameplayPlayerAttributes.getState()
  if (state.ep.current <= 0) return
  const next = state.statusEffects.filter(
    (entry) => entry.effectId !== "exhausted"
  )
  if (next.length !== state.statusEffects.length) {
    useGameplayPlayerAttributes.setState({ statusEffects: next })
    gameplayPublish({ kind: "status_effect.removed", detail: "exhausted" })
  }
}

export function gameplayAttributesAddStatusEffect(
  input: Readonly<{
    effectId: string
    label?: string
    polarity?: GameplayStatusEffectInstance["polarity"]
    stacks?: number
    durationSeconds?: number | null
  }>
): void {
  gameplayApplyStatusEffect(input)
}

export function gameplayAttributesRemoveStatusEffect(effectId: string): void {
  const state = useGameplayPlayerAttributes.getState()
  useGameplayPlayerAttributes.setState({
    statusEffects: state.statusEffects.filter(
      (entry) => entry.effectId !== effectId
    ),
  })
  gameplayPublish({ kind: "status_effect.removed", detail: effectId })
}

export function gameplayAttributesReviveAfterRespawn(): void {
  const state = useGameplayPlayerAttributes.getState()
  const statusEffects =
    state.ep.current <= 0
      ? state.statusEffects.filter((entry) => entry.effectId === "exhausted")
      : []
  const respawnHp =
    gameplayGetLevelResourceDefaults()?.initial?.hp ?? state.hp.max
  useGameplayPlayerAttributes.setState({
    lifecycle: "alive",
    hp: clampResource(state.hp, respawnHp),
    lastDamageAtMs: null,
    modifiers: [],
    statusEffects,
  })
  gameplayPublish({ kind: "player.respawned", detail: "checkpoint" })
  publishResource(
    "health.changed",
    "respawn",
    Math.min(state.hp.max, respawnHp) - state.hp.current
  )
}

export function gameplayAttributesResetToDefaults(): void {
  const generation = useGameplayPlayerAttributes.getState().sessionGeneration
  useGameplayPlayerAttributes.setState(
    gameplayPlayerAttributesInitialState(generation),
    true
  )
  gameplayPublish({ kind: "session.reset", detail: "attributes-reset" })
}

export function gameplayAttributesExpireModifiersAndEffects(
  nowMs: number
): void {
  const state = useGameplayPlayerAttributes.getState()
  const modifiers = state.modifiers.filter(
    (entry) => entry.expiresAtMs === null || entry.expiresAtMs > nowMs
  )
  const expired = state.statusEffects.filter(
    (entry) => entry.expiresAtMs !== null && entry.expiresAtMs <= nowMs
  )
  const statusEffects = state.statusEffects.filter(
    (entry) => entry.expiresAtMs === null || entry.expiresAtMs > nowMs
  )
  if (
    modifiers.length === state.modifiers.length &&
    statusEffects.length === state.statusEffects.length
  ) {
    return
  }
  for (const entry of expired) {
    gameplayPublish({
      kind: "status_effect.expired",
      detail: entry.effectId,
    })
  }
  useGameplayPlayerAttributes.setState({ modifiers, statusEffects })
}
