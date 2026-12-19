import { GAMEPLAY_XP_LEVEL_THRESHOLDS } from "@modules/gameplay/gameplay-player-attributes.constants"
import type {
  GameplayAttributeModifier,
  GameplayPlayerAttributesSnapshot,
  GameplayPlayerAttributesState,
  GameplayRegenConfig,
  GameplaySecondaryProperties,
  GameplayStatusEffectInstance,
} from "@modules/gameplay/gameplay-player-attributes.types"
import { GAMEPLAY_STATUS_EFFECT_BY_ID } from "@modules/gameplay/gameplay-status-effect-registry"

export function gameplayLevelFromXp(xpTotal: number): number {
  let level = 1
  for (let index = 1; index < GAMEPLAY_XP_LEVEL_THRESHOLDS.length; index++) {
    const threshold = GAMEPLAY_XP_LEVEL_THRESHOLDS[index]
    if (threshold === undefined || xpTotal < threshold) break
    level = index + 1
  }
  return level
}

export function gameplayXpBoundsForLevel(level: number): {
  start: number
  next: number | null
} {
  const index = Math.max(0, level - 1)
  const start = GAMEPLAY_XP_LEVEL_THRESHOLDS[index] ?? 0
  const next = GAMEPLAY_XP_LEVEL_THRESHOLDS[index + 1] ?? null
  return { start, next }
}

function applyPropertyModifiers(
  base: GameplaySecondaryProperties,
  modifiers: readonly GameplayAttributeModifier[]
): GameplaySecondaryProperties {
  const merged = { ...base }
  for (const modifier of modifiers) {
    for (const [key, value] of Object.entries(modifier.propertyDeltas)) {
      if (value === undefined) continue
      const k = key as keyof GameplaySecondaryProperties
      merged[k] = (merged[k] ?? 0) + value
    }
  }
  return merged
}

function applyStatusPropertyModifiers(
  base: GameplaySecondaryProperties,
  effects: readonly GameplayStatusEffectInstance[]
): GameplaySecondaryProperties {
  const merged = { ...base }
  for (const instance of effects) {
    const definition = GAMEPLAY_STATUS_EFFECT_BY_ID[instance.effectId]
    if (!definition?.propertyDeltas) continue
    const stacks = Math.max(1, instance.stacks)
    for (const [key, value] of Object.entries(definition.propertyDeltas)) {
      if (value === undefined) continue
      const propertyKey = key as keyof GameplaySecondaryProperties
      merged[propertyKey] = (merged[propertyKey] ?? 0) + value * stacks
    }
  }
  return merged
}

function resolveRegen(
  base: GameplayRegenConfig,
  modifiers: readonly GameplayAttributeModifier[],
  effects: readonly GameplayStatusEffectInstance[],
  properties: GameplaySecondaryProperties
): GameplayRegenConfig {
  let hpMult = properties.hpRegen
  let epMult = properties.epRegen
  let mpMult = properties.mpRegen
  for (const modifier of modifiers) {
    hpMult *= modifier.hpRegenMultiplier
    epMult *= modifier.epRegenMultiplier
    mpMult *= modifier.mpRegenMultiplier
  }
  for (const instance of effects) {
    const definition = GAMEPLAY_STATUS_EFFECT_BY_ID[instance.effectId]
    if (!definition) continue
    if (definition.hpRegenMultiplier)
      hpMult *= definition.hpRegenMultiplier ** instance.stacks
    if (definition.epRegenMultiplier)
      epMult *= definition.epRegenMultiplier ** instance.stacks
    if (definition.mpRegenMultiplier)
      mpMult *= definition.mpRegenMultiplier ** instance.stacks
  }
  return {
    hpPerSecond: base.hpPerSecond * hpMult,
    epPerSecond: base.epPerSecond * epMult,
    mpPerSecond: base.mpPerSecond * mpMult,
    hpDelayAfterDamageSeconds: base.hpDelayAfterDamageSeconds,
  }
}

export function gameplayAttributesResolveSnapshot(
  state: GameplayPlayerAttributesState
): GameplayPlayerAttributesSnapshot {
  const activeModifiers = state.modifiers
  const activeEffects = state.statusEffects
  const propertiesResolved = applyStatusPropertyModifiers(
    applyPropertyModifiers(state.propertiesBase, activeModifiers),
    activeEffects
  )
  const regenResolved = resolveRegen(
    state.regen,
    activeModifiers,
    activeEffects,
    propertiesResolved
  )
  const { start, next } = gameplayXpBoundsForLevel(state.level)
  return {
    hp: state.hp,
    ep: state.ep,
    mp: state.mp,
    xpTotal: state.xpTotal,
    level: state.level,
    soulPoints: state.soulPoints,
    xpLevelStart: start,
    xpLevelNext: next ?? start,
    propertiesResolved,
    regenResolved,
    statusEffects: state.statusEffects,
    elements: state.elements,
    lifecycle: state.lifecycle,
  }
}
