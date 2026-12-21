import {
  abilitiesPeekRuntime,
  abilitiesRuntimePatch,
} from "@modules/abilities/stores/abilities-runtime-store"
import { ABILITY_DEFINITION_BY_ID } from "@modules/abilities/utils/ability-default-registry"
import {
  abilityPublishCompleted,
  abilityPublishCooldownCompleted,
  abilityPublishInterrupted,
} from "@modules/abilities/utils/ability-events"
import {
  gameplayAttributesExpireModifiersAndEffects,
  gameplayAttributesRemoveModifier,
  gameplayAttributesRemoveStatusEffect,
} from "@modules/gameplay/utils/gameplay-player-attributes-api"

export function abilitiesTickLifecycle(atMs: number): void {
  gameplayAttributesExpireModifiersAndEffects(atMs)
  const runtime = abilitiesPeekRuntime()
  const cooldownEndsAtMs = { ...runtime.cooldownEndsAtMs }
  let cooldownChanged = false
  for (const [abilityId, endsAt] of Object.entries(cooldownEndsAtMs)) {
    if (endsAt <= atMs) {
      delete cooldownEndsAtMs[abilityId]
      cooldownChanged = true
      abilityPublishCooldownCompleted(abilityId)
    }
  }
  const stillActive = []
  for (const instance of runtime.active) {
    if (instance.endsAtMs !== null && instance.endsAtMs <= atMs) {
      for (const modId of instance.modifierIds) {
        gameplayAttributesRemoveModifier(modId)
      }
      for (const effectId of instance.statusEffectIds) {
        gameplayAttributesRemoveStatusEffect(effectId)
      }
      abilityPublishCompleted(instance.abilityId)
      continue
    }
    stillActive.push(instance)
  }
  if (cooldownChanged || stillActive.length !== runtime.active.length) {
    abilitiesRuntimePatch({
      cooldownEndsAtMs,
      active: stillActive,
    })
  }
}

export function abilitiesInterruptActive(reason: string): void {
  const runtime = abilitiesPeekRuntime()
  if (!runtime.active.length) return
  for (const instance of runtime.active) {
    const def = ABILITY_DEFINITION_BY_ID[instance.abilityId]
    if (def?.interruptible) {
      abilityPublishInterrupted(instance.abilityId, reason)
    }
    for (const modId of instance.modifierIds) {
      gameplayAttributesRemoveModifier(modId)
    }
    for (const effectId of instance.statusEffectIds) {
      gameplayAttributesRemoveStatusEffect(effectId)
    }
    abilityPublishCompleted(instance.abilityId)
  }
  abilitiesRuntimePatch({ active: [] })
}
