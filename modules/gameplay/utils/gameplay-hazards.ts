import {
  GAMEPLAY_FALL_DAMAGE_MIN_METERS,
  GAMEPLAY_FALL_DAMAGE_PER_METER,
} from "@modules/gameplay/gameplay.constants"
import { gameplayTriggerDeathRespawn } from "@modules/gameplay/utils/gameplay-death"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayAttributesApplyDamage } from "@modules/gameplay/utils/gameplay-player-attributes-api"

export function gameplayApplyFallDamage(fallDistanceMeters: number): void {
  if (fallDistanceMeters < GAMEPLAY_FALL_DAMAGE_MIN_METERS) return
  const extra = fallDistanceMeters - GAMEPLAY_FALL_DAMAGE_MIN_METERS
  const damage = Math.max(1, Math.ceil(extra * GAMEPLAY_FALL_DAMAGE_PER_METER))
  gameplayApplyDamage(damage, "fall")
}

export function gameplayApplyHazardDamage(reason: string, amount = 1): void {
  gameplayPublish({ kind: "player.hazard", detail: reason })
  gameplayApplyDamage(amount, reason)
}

function gameplayApplyDamage(amount: number, reason: string): void {
  const died = gameplayAttributesApplyDamage(amount, reason)
  if (died) {
    gameplayPublish({ kind: "objective.failed", detail: reason })
    gameplayTriggerDeathRespawn(reason)
  }
}
