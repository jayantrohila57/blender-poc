import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import {
  playerDirectionalInputClear,
  playerDirectionalInputSubmit,
} from "@modules/player/utils/player-directional-input"
import { playerInputKeyCaptureIsActive } from "@modules/player/utils/player-input-key-capture"
import { playerInputPreferencesPeekKeyboard } from "@modules/player/utils/player-input-preferences"
import { playerIsGameplayInputBlocked } from "@modules/player/utils/player-is-gameplay-input-blocked"
import { playerKeyboardBindingsDirectionForCode } from "@modules/player/utils/player-keyboard-bindings"

export type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"

function directionFromKey(event: KeyboardEvent): PlayerInputDirection | null {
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
