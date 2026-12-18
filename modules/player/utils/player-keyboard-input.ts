import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import {
  playerDirectionalInputClear,
  playerDirectionalInputHasPending,
  playerDirectionalInputSubmit,
  playerDirectionalInputTryConsumeWhenReady,
} from "@modules/player/utils/player-directional-input"
import { playerIsGameplayInputBlocked } from "@modules/player/utils/player-is-gameplay-input-blocked"

export type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"

const KEY_CODE_TO_DIRECTION: Partial<Record<string, PlayerInputDirection>> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyA: "left",
  KeyD: "right",
  KeyS: "down",
  KeyW: "up",
}

function directionFromKey(event: KeyboardEvent): PlayerInputDirection | null {
  return KEY_CODE_TO_DIRECTION[event.code] ?? null
}

export function playerKeyboardInputHandleKeyDown(event: KeyboardEvent): void {
  if (
    event.defaultPrevented ||
    event.repeat ||
    playerIsGameplayInputBlocked(event.target)
  ) {
    return
  }

  const direction = directionFromKey(event)
  if (!direction) {
    return
  }

  event.preventDefault()
  playerDirectionalInputSubmit(direction)
}

export function playerKeyboardInputHandleKeyUp(event: KeyboardEvent): void {
  if (playerIsGameplayInputBlocked(event.target)) {
    return
  }

  const direction = directionFromKey(event)
  if (!direction) {
    return
  }

  event.preventDefault()
}

export function playerKeyboardInputClear(): void {
  playerDirectionalInputClear()
}

/** @deprecated Prefer `playerDirectionalInputTryConsumeWhenReady`. */
export function playerKeyboardInputTryConsumeRoll(
  isReady: () => boolean,
  canApplyDirection: (direction: PlayerInputDirection) => boolean
): PlayerInputDirection | null {
  return playerDirectionalInputTryConsumeWhenReady(isReady, canApplyDirection)
}

/** @deprecated Prefer `playerDirectionalInputHasPending`. */
export function playerKeyboardInputBufferedRollCount(): number {
  return playerDirectionalInputHasPending() ? 1 : 0
}
