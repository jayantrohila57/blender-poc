import {
  GAMEPLAY_FALL_DAMAGE_MIN_METERS,
  GAMEPLAY_FALL_DAMAGE_PER_METER,
} from "@modules/gameplay/gameplay.constants"
import { useGameplayRuntime } from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayTriggerDeathRespawn } from "@modules/gameplay/utils/gameplay-death"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"

export function gameplayApplyFallDamage(fallDistanceMeters: number): void {
  if (fallDistanceMeters < GAMEPLAY_FALL_DAMAGE_MIN_METERS) return
  const extra = fallDistanceMeters - GAMEPLAY_FALL_DAMAGE_MIN_METERS
  const damage = Math.max(1, Math.ceil(extra * GAMEPLAY_FALL_DAMAGE_PER_METER))
  gameplayApplyDamage(damage, "fall")
}

export function gameplayApplyHazardDamage(reason: string): void {
  gameplayPublish({ kind: "player.hazard", detail: reason })
  gameplayApplyDamage(1, reason)
}

function gameplayApplyDamage(amount: number, reason: string): void {
  const { health } = useGameplayRuntime.getState()
  const next = Math.max(0, health - amount)
  useGameplayRuntime.setState({ health: next })
  if (next === 0) {
    gameplayPublish({ kind: "objective.failed", detail: reason })
    gameplayTriggerDeathRespawn(reason)
  }
}
