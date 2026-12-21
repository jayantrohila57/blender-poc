import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"

export function abilityPublishActivated(abilityId: string): void {
  gameplayPublish({ kind: "ability.activated", detail: abilityId })
}

export function abilityPublishCompleted(abilityId: string): void {
  gameplayPublish({ kind: "ability.completed", detail: abilityId })
}

export function abilityPublishFailed(abilityId: string, reason: string): void {
  gameplayPublish({
    kind: "ability.failed",
    detail: `ability:${abilityId}:${reason}`,
  })
}

export function abilityPublishInterrupted(
  abilityId: string,
  reason: string
): void {
  gameplayPublish({
    kind: "ability.interrupted",
    detail: `${abilityId}:${reason}`,
  })
}

export function abilityPublishCooldownStarted(
  abilityId: string,
  endsAtMs: number
): void {
  gameplayPublish({
    kind: "ability.cooldown.started",
    detail: abilityId,
    amount: endsAtMs,
  })
}

export function abilityPublishCooldownCompleted(abilityId: string): void {
  gameplayPublish({ kind: "ability.cooldown.completed", detail: abilityId })
}

export function abilityPublishUnlocked(abilityId: string): void {
  gameplayPublish({ kind: "ability.unlocked", detail: abilityId })
}

export function abilityPublishEquipped(abilityId: string): void {
  gameplayPublish({ kind: "ability.equipped", detail: abilityId })
}
