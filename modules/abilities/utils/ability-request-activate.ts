import type {
  AbilityActivateResult,
  AbilityActivationContext,
} from "@modules/abilities/abilities.types"
import { ABILITY_DEFINITION_BY_ID } from "@modules/abilities/utils/ability-default-registry"
import {
  abilitiesPeekRuntime,
  abilitiesRuntimePatch,
  abilitiesRuntimeSetDiagnostic,
} from "@modules/abilities/stores/abilities-runtime-store"
import {
  abilityCommitCosts,
  abilityResolveCosts,
} from "@modules/abilities/utils/ability-resource-bridge"
import { abilityExecuteEffects } from "@modules/abilities/utils/ability-execute-effects"
import {
  abilityPublishActivated,
  abilityPublishCompleted,
  abilityPublishCooldownStarted,
  abilityPublishFailed,
} from "@modules/abilities/utils/ability-events"
import { abilityValidateActivation } from "@modules/abilities/utils/ability-validate-activation"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import type { VoxelTileCoord } from "@modules/voxel"
import {
  gameplayAttributesPeekSnapshot,
  gameplayAttributesRemoveModifier,
  gameplayAttributesRemoveStatusEffect,
} from "@modules/gameplay/utils/gameplay-player-attributes-api"
import {
  abilityPublishInterrupted,
} from "@modules/abilities/utils/ability-events"

export type AbilityRequestInput = Readonly<{
  abilityId: string
  direction?: PlayerInputDirection | null
  targetTile?: VoxelTileCoord | null
  atMs?: number
}>

function cooldownMs(definition: { cooldownSeconds: number }): number {
  const mult =
    gameplayAttributesPeekSnapshot().propertiesResolved
      .abilityCooldownMultiplier
  return Math.max(0, definition.cooldownSeconds * 1000 * Math.max(0, mult))
}

export function abilityRequestActivate(
  input: AbilityRequestInput
): AbilityActivateResult {
  const definition = ABILITY_DEFINITION_BY_ID[input.abilityId]
  if (!definition) return { ok: false, reason: "unknown-ability" }
  const atMs = input.atMs ?? Date.now()
  const context: AbilityActivationContext = {
    abilityId: definition.id,
    direction: input.direction ?? null,
    targetTile: input.targetTile ?? null,
    atMs,
  }
  abilitiesRuntimeSetDiagnostic({
    atMs,
    abilityId: definition.id,
    phase: "validate",
    detail: "start",
  })
  const validation = abilityValidateActivation(definition, context)
  if (!validation.ok) {
    abilityPublishFailed(definition.id, validation.reason)
    abilitiesRuntimeSetDiagnostic({
      atMs,
      abilityId: definition.id,
      phase: "fail",
      detail: validation.reason,
    })
    return validation
  }
  const costs = abilityResolveCosts(definition)
  const execution = abilityExecuteEffects(definition, context)
  if (!execution.ok) {
    abilityPublishFailed(definition.id, execution.reason)
    abilitiesRuntimeSetDiagnostic({
      atMs,
      abilityId: definition.id,
      phase: "fail",
      detail: execution.reason,
    })
    return { ok: false, reason: execution.reason }
  }
  if (!abilityCommitCosts(definition, costs)) {
    abilityPublishFailed(definition.id, "commit-failed")
    return { ok: false, reason: "commit-failed" }
  }
  abilitiesRuntimeSetDiagnostic({
    atMs,
    abilityId: definition.id,
    phase: "commit",
    detail: execution.detail,
  })
  const runtime = abilitiesPeekRuntime()
  const cd = cooldownMs(definition)
  const cooldownEndsAtMs =
    cd > 0
      ? { ...runtime.cooldownEndsAtMs, [definition.id]: atMs + cd }
      : runtime.cooldownEndsAtMs
  let charges = runtime.charges
  if (definition.maxCharges !== null) {
    const current = charges[definition.id] ?? definition.maxCharges
    charges = { ...charges, [definition.id]: Math.max(0, current - 1) }
  }
  abilitiesRuntimePatch({ cooldownEndsAtMs, charges })
  if (cd > 0) abilityPublishCooldownStarted(definition.id, atMs + cd)
  abilityPublishActivated(definition.id)
  if (!execution.activeInstance) {
    abilityPublishCompleted(definition.id)
    abilitiesRuntimeSetDiagnostic({
      atMs,
      abilityId: definition.id,
      phase: "complete",
      detail: execution.detail,
    })
  }
  return { ok: true, detail: execution.detail }
}

export function abilityRequestCancel(abilityId: string): AbilityActivateResult {
  const runtime = abilitiesPeekRuntime()
  const active = runtime.active.filter((entry) => entry.abilityId !== abilityId)
  const removed = runtime.active.filter((entry) => entry.abilityId === abilityId)
  if (!removed.length) return { ok: false, reason: "not-active" }
  const definition = ABILITY_DEFINITION_BY_ID[abilityId]
  if (definition && !definition.cancellable) {
    return { ok: false, reason: "not-cancellable" }
  }
  for (const instance of removed) {
    abilityPublishInterrupted(instance.abilityId, "cancelled")
    for (const modId of instance.modifierIds) {
      gameplayAttributesRemoveModifier(modId)
    }
    for (const effectId of instance.statusEffectIds) {
      gameplayAttributesRemoveStatusEffect(effectId)
    }
  }
  abilitiesRuntimePatch({ active })
  return { ok: true, detail: "cancelled" }
}