import {
  type PlayerInputDirection,
  playerDirectionalInputClear,
  playerDirectionalInputSubmit,
} from "@modules/player/utils/player-directional-input"
import { playerIsGameplayInputBlockedFromDocument } from "@modules/player/utils/player-is-gameplay-input-blocked"

export type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"

const activePointerIds = new Set<number>()
/** Pointer that issued the latest touch submit (for source-aware cancel). */
let lastSubmitPointerId: number | null = null

export function playerTouchInputResetState(): void {
  activePointerIds.clear()
  lastSubmitPointerId = null
}

export function playerTouchInputActivePointerCount(): number {
  return activePointerIds.size
}

export function playerTouchInputHandlePointerDown(
  direction: PlayerInputDirection,
  pointerId: number
): void {
  if (playerIsGameplayInputBlockedFromDocument()) {
    return
  }

  if (activePointerIds.has(pointerId)) {
    return
  }

  activePointerIds.add(pointerId)
  playerDirectionalInputSubmit(direction, "touch")
  lastSubmitPointerId = pointerId
}

export function playerTouchInputHandlePointerUp(pointerId: number): void {
  activePointerIds.delete(pointerId)
}

export function playerTouchInputHandlePointerCancel(pointerId: number): void {
  activePointerIds.delete(pointerId)

  if (lastSubmitPointerId === pointerId) {
    playerDirectionalInputClear("touch")
    lastSubmitPointerId = null
  }
}

export function playerTouchInputClear(): void {
  if (lastSubmitPointerId !== null) {
    playerDirectionalInputClear("touch")
  }

  playerTouchInputResetState()
}
