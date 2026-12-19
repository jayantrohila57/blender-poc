import { GAMEPLAY_XP_LEVEL_THRESHOLDS } from "@modules/gameplay/gameplay-player-attributes.constants"
import type {
  GameplayAttributeModifier,
  GameplayPlayerAttributesSnapshot,
  GameplayPlayerAttributesState,
  GameplayRegenConfig,
  GameplaySecondaryProperties,
} from "@modules/gameplay/gameplay-player-attributes.types"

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

function resolveRegen(
  base: GameplayRegenConfig,
  modifiers: readonly GameplayAttributeModifier[],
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
  const propertiesResolved = applyPropertyModifiers(
    state.propertiesBase,
    activeModifiers
  )
  const regenResolved = resolveRegen(
    state.regen,
    activeModifiers,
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
