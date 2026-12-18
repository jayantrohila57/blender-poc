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

/** Stable pointer id for Playwright (not a real hardware pointer). */
export const PLAYER_TOUCH_INPUT_E2E_POINTER_ID = -42

declare global {
  interface Window {
    __PLAYER_TOUCH_E2E_PRESS__?: (direction: PlayerInputDirection) => void
  }
}

export function playerTouchInputE2ePress(
  direction: PlayerInputDirection
): void {
  playerTouchInputHandlePointerDown(direction, PLAYER_TOUCH_INPUT_E2E_POINTER_ID)
  playerTouchInputHandlePointerUp(PLAYER_TOUCH_INPUT_E2E_POINTER_ID)
}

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