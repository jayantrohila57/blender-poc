import { GAMEPLAY_STATUS_EFFECT_BY_ID } from "@modules/gameplay/gameplay-status-effect-registry"
import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import {
  gameplayAttributesHeal,
  gameplayAttributesRestoreEnergy,
  gameplayAttributesRestoreMana,
} from "@modules/gameplay/utils/gameplay-player-attributes-api"

const periodicRemainingByInstance = new Map<string, number>()

export function gameplayResetPlayerStatusTicks(): void {
  periodicRemainingByInstance.clear()
}

export function gameplayStatusEffectsPeriodicStep(dtSeconds: number): void {
  if (dtSeconds <= 0) return
  const state = useGameplayPlayerAttributes.getState()
  if (state.lifecycle === "dead") return

  for (const instance of state.statusEffects) {
    const definition = GAMEPLAY_STATUS_EFFECT_BY_ID[instance.effectId]
    const interval = definition?.periodicIntervalSeconds
    if (!interval || interval <= 0) continue

    const key = instance.instanceId
    const remaining =
      (periodicRemainingByInstance.get(key) ?? interval) - dtSeconds
    if (remaining > 0) {
      periodicRemainingByInstance.set(key, remaining)
      continue
    }
    periodicRemainingByInstance.set(key, interval)

    if (definition.periodicHpDelta) {
      gameplayAttributesHeal(
        definition.periodicHpDelta * instance.stacks,
        `status:${instance.effectId}`
      )
    }
    if (definition.periodicEpDelta) {
      gameplayAttributesRestoreEnergy(
        definition.periodicEpDelta * instance.stacks,
        `status:${instance.effectId}`
      )
    }
    if (definition.periodicMpDelta) {
      gameplayAttributesRestoreMana(
        definition.periodicMpDelta * instance.stacks,
        `status:${instance.effectId}`
      )
    }
    gameplayPublish({
      kind: "status_effect.applied",
      detail: `tick:${instance.effectId}`,
    })
  }
}
