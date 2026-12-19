import type { GameplayRegenConfig } from "@modules/gameplay/gameplay-player-attributes.types"
import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import {
  gameplayAttributesExpireModifiersAndEffects,
  gameplayAttributesHeal,
  gameplayAttributesRestoreEnergy,
  gameplayAttributesRestoreMana,
} from "@modules/gameplay/utils/gameplay-player-attributes-api"
import { gameplayAttributesResolveSnapshot } from "@modules/gameplay/utils/gameplay-player-attributes-resolve"
import { gameplayStatusEffectsPeriodicStep } from "@modules/gameplay/utils/gameplay-status-effect-tick"

let regenAccumulatorSeconds = 0

function regenHpIfReady(
  step: number,
  nowMs: number,
  regen: GameplayRegenConfig,
  lastDamageAtMs: number | null,
  hpCurrent: number,
  hpMax: number
): void {
  if (hpCurrent >= hpMax) return
  const sinceDamage = lastDamageAtMs
    ? (nowMs - lastDamageAtMs) / 1000
    : Number.POSITIVE_INFINITY
  if (sinceDamage < regen.hpDelayAfterDamageSeconds) return
  const healAmount = regen.hpPerSecond * step
  if (healAmount >= 0.01) gameplayAttributesHeal(healAmount, "regen")
}

function regenPool(
  current: number,
  max: number,
  rate: number,
  step: number,
  restore: (amount: number, reason: string) => void
): void {
  if (current >= max) return
  const gain = rate * step
  if (gain >= 0.01) restore(gain, "regen")
}

/** Fixed-rate regen (call once per physics step with fixed dt). */
export function gameplayAttributesRegenStep(dtSeconds: number): void {
  if (dtSeconds <= 0) return
  const nowMs = Date.now()
  gameplayAttributesExpireModifiersAndEffects(nowMs)
  gameplayStatusEffectsPeriodicStep(dtSeconds)

  const state = useGameplayPlayerAttributes.getState()
  if (state.lifecycle === "dead") return

  const regen = gameplayAttributesResolveSnapshot(state).regenResolved

  regenAccumulatorSeconds += dtSeconds
  if (regenAccumulatorSeconds < 0.25) return
  const step = regenAccumulatorSeconds
  regenAccumulatorSeconds = 0

  regenHpIfReady(
    step,
    nowMs,
    regen,
    state.lastDamageAtMs,
    state.hp.current,
    state.hp.max
  )
  regenPool(
    state.ep.current,
    state.ep.max,
    regen.epPerSecond,
    step,
    gameplayAttributesRestoreEnergy
  )
  regenPool(
    state.mp.current,
    state.mp.max,
    regen.mpPerSecond,
    step,
    gameplayAttributesRestoreMana
  )
}

export function gameplayAttributesRegenReset(): void {
  regenAccumulatorSeconds = 0
}
