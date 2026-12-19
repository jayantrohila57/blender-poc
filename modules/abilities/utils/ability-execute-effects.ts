import type {
  AbilityActivateResult,
  AbilityActivationContext,
  AbilityActiveInstance,
  AbilityDefinition,
  AbilityEffectSpec,
} from "@modules/abilities/abilities.types"
import {
  abilitiesPeekRuntime,
  abilitiesRuntimePatch,
} from "@modules/abilities/stores/abilities-runtime-store"
import type { GameplaySecondaryProperties } from "@modules/gameplay/gameplay-player-attributes.types"
import {
  gameplayAttributesAddModifier,
  gameplayAttributesAddStatusEffect,
  gameplayAttributesHeal,
} from "@modules/gameplay/utils/gameplay-player-attributes-api"
import { playerTryBeginForcedSlide } from "@modules/player/utils/player-ability-motion"

function endsAtMs(
  atMs: number,
  durationSeconds: number | null | undefined
): number | null {
  if (durationSeconds === null || durationSeconds === undefined) return null
  return atMs + durationSeconds * 1000
}

function runEffect(
  spec: AbilityEffectSpec,
  definition: AbilityDefinition,
  context: AbilityActivationContext,
  modifierIds: string[],
  statusEffectIds: string[]
): AbilityActivateResult {
  switch (spec.kind) {
    case "heal": {
      const amount = spec.amount ?? 0
      if (amount <= 0) return { ok: false, reason: "invalid-heal" }
      gameplayAttributesHeal(amount, `ability:${definition.id}`)
      return { ok: true, detail: `heal:${amount}` }
    }
    case "dash_slide": {
      const tiles = spec.slideTiles ?? definition.rangeTiles
      if (!context.direction) return { ok: false, reason: "missing-direction" }
      if (!playerTryBeginForcedSlide(context.direction, tiles)) {
        return { ok: false, reason: "dash-rejected" }
      }
      return { ok: true, detail: `dash:${tiles}` }
    }
    case "apply_status": {
      const effectId = spec.statusEffectId
      if (!effectId) return { ok: false, reason: "missing-status" }
      gameplayAttributesAddStatusEffect({
        effectId,
        durationSeconds: spec.statusDurationSeconds ?? null,
      })
      statusEffectIds.push(effectId)
      return { ok: true, detail: `status:${effectId}` }
    }
    case "apply_modifier":
    case "enhanced_jump_buff": {
      const label = spec.modifierLabel ?? definition.label
      const duration =
        spec.modifierDurationSeconds ?? definition.durationSeconds
      const modId = gameplayAttributesAddModifier({
        id: `ability:${definition.id}:${context.atMs}`,
        label,
        expiresAtMs: endsAtMs(context.atMs, duration),
        propertyDeltas: (spec.propertyDeltas ??
          {}) as Partial<GameplaySecondaryProperties>,
        hpRegenMultiplier: 1,
        epRegenMultiplier: 1,
        mpRegenMultiplier: 1,
      })
      modifierIds.push(modId)
      return { ok: true, detail: `modifier:${modId}` }
    }
    default:
      return { ok: false, reason: "unknown-effect" }
  }
}

export function abilityExecuteEffects(
  definition: AbilityDefinition,
  context: AbilityActivationContext
): AbilityActivateResult & {
  activeInstance: AbilityActiveInstance | null
} {
  const modifierIds: string[] = []
  const statusEffectIds: string[] = []
  let lastDetail = ""
  for (const effect of definition.effects) {
    const result = runEffect(
      effect,
      definition,
      context,
      modifierIds,
      statusEffectIds
    )
    if (!result.ok) return { ...result, activeInstance: null }
    lastDetail = result.detail
  }
  const runtime = abilitiesPeekRuntime()
  const hasDuration =
    definition.durationSeconds !== null && definition.durationSeconds > 0
  let activeInstance: AbilityActiveInstance | null = null
  if (hasDuration || modifierIds.length > 0 || statusEffectIds.length > 0) {
    const instanceId = `ab-${runtime.nextInstanceId}`
    activeInstance = {
      instanceId,
      abilityId: definition.id,
      startedAtMs: context.atMs,
      endsAtMs: endsAtMs(context.atMs, definition.durationSeconds),
      modifierIds,
      statusEffectIds,
    }
    abilitiesRuntimePatch({
      nextInstanceId: runtime.nextInstanceId + 1,
      active: [...runtime.active, activeInstance],
    })
  }
  return { ok: true, detail: lastDetail || "executed", activeInstance }
}
