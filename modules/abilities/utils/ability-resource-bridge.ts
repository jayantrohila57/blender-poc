import type {
  AbilityDefinition,
  AbilityResourceCosts,
} from "@modules/abilities/abilities.types"
import {
  abilityCommitElementCosts,
  abilityElementCostsAffordable,
} from "@modules/abilities/utils/ability-element-costs"
import type { GameplayElementId } from "@modules/gameplay/gameplay-element-id.types"
import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import {
  gameplayAttributesConsumeEnergy,
  gameplayAttributesConsumeMana,
  gameplayAttributesPeekSnapshot,
  gameplayAttributesSetPoolCurrent,
  gameplayAttributesSpendSoulPoints,
} from "@modules/gameplay/utils/gameplay-player-attributes-api"

function scaledCost(base: number, multiplier: number): number {
  return Math.max(0, Math.ceil(base * Math.max(0, multiplier)))
}

export function abilityResolveCosts(
  definition: AbilityDefinition
): AbilityResourceCosts {
  const mult =
    gameplayAttributesPeekSnapshot().propertiesResolved.abilityCostMultiplier
  const costs = definition.resourceCosts
  const elementPoints = costs.elementPoints
    ? (Object.fromEntries(
        Object.entries(costs.elementPoints).map(([k, v]) => [
          k,
          scaledCost(v ?? 0, mult),
        ])
      ) as Partial<Record<GameplayElementId, number>>)
    : undefined
  return {
    hp: costs.hp ? scaledCost(costs.hp, mult) : undefined,
    ep: costs.ep ? scaledCost(costs.ep, mult) : undefined,
    mp: costs.mp ? scaledCost(costs.mp, mult) : undefined,
    soulPoints: costs.soulPoints,
    elementPoints,
  }
}

export function abilityCanAffordCosts(costs: AbilityResourceCosts): boolean {
  const snap = gameplayAttributesPeekSnapshot()
  if (costs.hp && snap.hp.current < costs.hp) return false
  if (costs.ep && snap.ep.current < costs.ep) return false
  if (costs.mp && snap.mp.current < costs.mp) return false
  if (costs.soulPoints && snap.soulPoints < costs.soulPoints) return false
  return abilityElementCostsAffordable(snap, costs.elementPoints)
}

function abilityCommitPoolCosts(
  costs: AbilityResourceCosts,
  reason: string
): boolean {
  if (costs.hp && costs.hp > 0) {
    const hp = useGameplayPlayerAttributes.getState().hp.current
    if (hp < costs.hp) return false
    gameplayAttributesSetPoolCurrent("hp", hp - costs.hp, reason)
  }
  if (costs.ep && costs.ep > 0) {
    if (!gameplayAttributesConsumeEnergy(costs.ep, reason)) return false
  }
  if (costs.mp && costs.mp > 0) {
    if (!gameplayAttributesConsumeMana(costs.mp, reason)) return false
  }
  if (costs.soulPoints && costs.soulPoints > 0) {
    return gameplayAttributesSpendSoulPoints(costs.soulPoints, reason)
  }
  return true
}

/** Call only after successful execution. */
export function abilityCommitCosts(
  definition: AbilityDefinition,
  costs: AbilityResourceCosts
): boolean {
  const reason = `ability:${definition.id}`
  if (!abilityCommitPoolCosts(costs, reason)) return false
  abilityCommitElementCosts(costs.elementPoints)
  return true
}
