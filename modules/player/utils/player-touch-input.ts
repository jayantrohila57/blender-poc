import {
  type PlayerAction,
  playerDirectionalInputClear,
  playerPress,
  playerRelease,
} from "@modules/player/utils/player-directional-input"
import { playerIsGameplayInputBlockedFromDocument } from "@modules/player/utils/player-is-gameplay-input-blocked"

export type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"

const activePointerIds = new Set<number>()

export function playerTouchInputResetState(): void {
  activePointerIds.clear()
}

export function playerTouchInputActivePointerCount(): number {
  return activePointerIds.size
}

export function playerTouchInputHandlePointerDown(
  direction: PlayerAction,
  pointerId: number
): void {
  if (playerIsGameplayInputBlockedFromDocument()) {
    return
  }

  if (activePointerIds.has(pointerId)) {
    return
  }

  activePointerIds.add(pointerId)
  playerPress(direction, "touch", String(pointerId))
}

export function playerTouchInputHandlePointerUp(pointerId: number): void {
  activePointerIds.delete(pointerId)
  playerRelease("touch", String(pointerId))
}

export function playerTouchInputHandlePointerCancel(pointerId: number): void {
  // Normal pointerup also emits lostpointercapture; preserve that tap.
  if (activePointerIds.has(pointerId)) playerTouchInputClear()
}

export function playerTouchInputClear(): void {
  playerDirectionalInputClear("touch")
  playerTouchInputResetState()
}
