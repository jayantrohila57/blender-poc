import type { GameplayEnergyActionId } from "@modules/gameplay/gameplay-player-attributes.constants"
import { GAMEPLAY_ENERGY_ACTION_COSTS } from "@modules/gameplay/gameplay-player-attributes.constants"
import type { GameplayScenarioAttributeProfile } from "@modules/gameplay/gameplay-scenario-attribute-profile.types"
import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import {
  gameplayAttributesAddStatusEffect,
  gameplayAttributesGrantSoulPoints,
  gameplayAttributesGrantXp,
  gameplayAttributesModifyElement,
  gameplayAttributesSetPoolCurrent,
  gameplayAttributesSetPoolMax,
  gameplayAttributesSetPropertiesBase,
  gameplayAttributesSetRegen,
} from "@modules/gameplay/utils/gameplay-player-attributes-api"
import { gameplayLevelFromXp } from "@modules/gameplay/utils/gameplay-player-attributes-resolve"

let activeScenarioId: string | null = null
let energyCostOverrides: Partial<Record<GameplayEnergyActionId, number>> = {}
let completionRewards: GameplayScenarioAttributeProfile["completionRewards"] =
  []

export function gameplayPeekActiveScenarioId(): string | null {
  return activeScenarioId
}

export function gameplayClearScenarioAttributeSession(): void {
  activeScenarioId = null
  energyCostOverrides = {}
  completionRewards = []
}

export function gameplayPeekScenarioEnergyActionCost(
  actionId: GameplayEnergyActionId
): number {
  const override = energyCostOverrides[actionId]
  if (override !== undefined) return Math.max(0, override)
  return GAMEPLAY_ENERGY_ACTION_COSTS[actionId]
}

export function gameplayApplyScenarioAttributeProfile(
  scenarioId: string,
  profile: GameplayScenarioAttributeProfile
): void {
  activeScenarioId = scenarioId
  energyCostOverrides = { ...profile.energyCosts }
  completionRewards = profile.completionRewards ?? []

  if (profile.hp?.max !== undefined) {
    gameplayAttributesSetPoolMax("hp", profile.hp.max)
  }
  if (profile.hp?.current !== undefined) {
    gameplayAttributesSetPoolCurrent("hp", profile.hp.current, "scenario-init")
  }
  if (profile.ep?.max !== undefined) {
    gameplayAttributesSetPoolMax("ep", profile.ep.max)
  }
  if (profile.ep?.current !== undefined) {
    gameplayAttributesSetPoolCurrent("ep", profile.ep.current, "scenario-init")
  }
  if (profile.mp?.max !== undefined) {
    gameplayAttributesSetPoolMax("mp", profile.mp.max)
  }
  if (profile.mp?.current !== undefined) {
    gameplayAttributesSetPoolCurrent("mp", profile.mp.current, "scenario-init")
  }
  if (profile.regen) gameplayAttributesSetRegen(profile.regen)
  if (profile.propertiesBase) {
    gameplayAttributesSetPropertiesBase(profile.propertiesBase)
  }
  if (profile.xpTotal !== undefined) {
    const xpTotal = profile.xpTotal
    useGameplayPlayerAttributes.setState({
      xpTotal,
      level: gameplayLevelFromXp(xpTotal),
    })
  }
  if (profile.soulPoints !== undefined) {
    useGameplayPlayerAttributes.setState({ soulPoints: profile.soulPoints })
  }
  for (const patch of profile.elementPatches ?? []) {
    gameplayAttributesModifyElement(
      patch.elementId,
      { points: patch.points, affinity: patch.affinity },
      "scenario-init"
    )
  }
  for (const effect of profile.startupStatusEffects ?? []) {
    gameplayAttributesAddStatusEffect({
      effectId: effect.effectId,
      stacks: effect.stacks,
      durationSeconds: effect.durationSeconds,
    })
  }
}

export function gameplayScenarioOnObjectiveCompleted(
  objectiveId: string
): void {
  if (!completionRewards?.length) return
  for (const reward of completionRewards) {
    if (reward.rewardId !== objectiveId) continue
    if (reward.xp) {
      gameplayAttributesGrantXp(
        reward.xp,
        `${activeScenarioId ?? "lab"}:${reward.rewardId}`,
        `scenario:${objectiveId}`
      )
    }
    if (reward.soulPoints) {
      gameplayAttributesGrantSoulPoints(
        reward.soulPoints,
        `${activeScenarioId ?? "lab"}:${reward.rewardId}`,
        `scenario:${objectiveId}`
      )
    }
  }
}
