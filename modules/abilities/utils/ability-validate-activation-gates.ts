import type {
  AbilityActivateResult,
  AbilityActivationContext,
  AbilityDefinition,
  AbilityRuntimeState,
} from "@modules/abilities/abilities.types"
import { abilitiesLevelAllows } from "@modules/abilities/stores/abilities-runtime-store"
import type { GameplayPlayerAttributesSnapshot } from "@modules/gameplay/gameplay-player-attributes.types"
import {
  playerGrounded,
  usePlayerStore,
} from "@modules/player/stores/player-store"

export function abilityValidateRuntimeGate(
  runtime: AbilityRuntimeState,
  definition: AbilityDefinition,
  context: AbilityActivationContext
): AbilityActivateResult | null {
  if (
    !abilitiesLevelAllows(definition.id) ||
    !runtime.unlockedIds.has(definition.id)
  ) {
    return { ok: false, reason: "locked" }
  }
  if (
    definition.activation.requiresEquipped &&
    !runtime.equippedIds.includes(definition.id)
  ) {
    return { ok: false, reason: "not-equipped" }
  }
  const cdEnd = runtime.cooldownEndsAtMs[definition.id] ?? 0
  if (context.atMs < cdEnd) return { ok: false, reason: "cooldown" }
  if (definition.maxCharges !== null) {
    const charges = runtime.charges[definition.id] ?? definition.maxCharges
    if (charges <= 0) return { ok: false, reason: "no-charges" }
  }
  return null
}

export function abilityValidatePlayerActivation(
  definition: AbilityDefinition,
  snap: GameplayPlayerAttributesSnapshot,
  context: AbilityActivationContext
): AbilityActivateResult | null {
  if (snap.lifecycle === "dead") return { ok: false, reason: "dead" }
  const frame = usePlayerStore.getState()
  const grounded =
    playerGrounded(frame.motion) || frame.motion.phase === "respawning"
  if (definition.activation.grounded && !grounded) {
    return { ok: false, reason: "not-grounded" }
  }
  if (definition.activation.notGrounded && grounded) {
    return { ok: false, reason: "grounded" }
  }
  const hpPct = snap.hp.max > 0 ? snap.hp.current / snap.hp.max : 0
  if (
    definition.activation.minHpPercent !== undefined &&
    hpPct < definition.activation.minHpPercent
  ) {
    return { ok: false, reason: "hp-too-low" }
  }
  if (
    definition.activation.maxHpPercent !== undefined &&
    hpPct > definition.activation.maxHpPercent
  ) {
    return { ok: false, reason: "hp-too-high" }
  }
  if (definition.targeting === "direction" && !context.direction) {
    return { ok: false, reason: "missing-direction" }
  }
  return null
}
