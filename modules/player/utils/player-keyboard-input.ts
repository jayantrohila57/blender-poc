import type { PlayerAction } from "@modules/player/utils/player-directional-input"
import {
  playerDirectionalInputClear,
  playerPress,
  playerRelease,
} from "@modules/player/utils/player-directional-input"
import { playerInputKeyCaptureIsActive } from "@modules/player/utils/player-input-key-capture"
import { playerInputPreferencesPeekKeyboard } from "@modules/player/utils/player-input-preferences"
import { playerIsGameplayInputBlocked } from "@modules/player/utils/player-is-gameplay-input-blocked"
import { playerKeyboardBindingsDirectionForCode } from "@modules/player/utils/player-keyboard-bindings"

export type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"

function directionFromKey(event: KeyboardEvent): PlayerAction | null {
  return playerKeyboardBindingsDirectionForCode(
    event.code,
    playerInputPreferencesPeekKeyboard()
  )
}

export function playerKeyboardInputHandleKeyDown(event: KeyboardEvent): void {
  if (playerInputKeyCaptureIsActive()) {
    return
  }

  const direction = directionFromKey(event)

  if (playerIsGameplayInputBlocked(event.target)) {
    if (direction) {
      playerDirectionalInputClear()
    }
    return
  }

  if (
    event.defaultPrevented ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey
  ) {
    return
  }

  if (!direction) {
    return
  }

  if (
    event.code === "Space" &&
    event.target instanceof HTMLElement &&
    event.target.closest("button:focus-visible")
  )
    return
  event.preventDefault()
  if (!event.repeat) playerPress(direction, "keyboard", event.code)
}

export function playerKeyboardInputHandleKeyUp(event: KeyboardEvent): void {
  playerRelease("keyboard", event.code)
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
