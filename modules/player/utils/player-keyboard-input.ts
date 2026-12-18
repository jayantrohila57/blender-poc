import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import {
  playerDirectionalInputClear,
  playerDirectionalInputSubmit,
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
  const direction = directionFromKey(event)

  if (playerIsGameplayInputBlocked(event.target)) {
    if (direction) {
      playerDirectionalInputClear()
    }
    return
  }

  if (event.defaultPrevented || event.repeat) {
    return
  }

  if (!direction) {
    return
  }

  event.preventDefault()
  playerDirectionalInputSubmit(direction, "keyboard")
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
