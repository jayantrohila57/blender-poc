import type { PlayerAction } from "@modules/player/utils/player-directional-input"
import {
  playerDirectionalInputClear,
  playerPress,
  playerRelease,
} from "@modules/player/utils/player-directional-input"
import { playerInputPreferencesPeekKeyboard } from "@modules/player/utils/player-input-preferences"
import { playerIsGameplayInputBlocked } from "@modules/player/utils/player-is-gameplay-input-blocked"
import { playerKeyboardBindingsDirectionForCode } from "@modules/player/utils/player-keyboard-bindings"

export type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"

function actionFromKey(event: KeyboardEvent): PlayerAction | null {
  return playerKeyboardBindingsDirectionForCode(
    event.code,
    playerInputPreferencesPeekKeyboard()
  )
}

export function playerKeyboardInputHandleKeyDown(event: KeyboardEvent): void {
  if (playerIsGameplayInputBlocked(event.target)) {
    playerKeyboardInputClear()
    return
  }

  if (
    event.defaultPrevented ||
    event.isComposing ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey
  ) {
    return
  }

  const action = actionFromKey(event)
  if (!action) return

  event.preventDefault()
  if (!event.repeat) playerPress(action, "keyboard", event.code)
}

export function playerKeyboardInputHandleKeyUp(event: KeyboardEvent): void {
  if (playerIsGameplayInputBlocked(event.target)) playerKeyboardInputClear()
  else playerRelease("keyboard", event.code)
}

export function playerKeyboardInputClear(): void {
  playerDirectionalInputClear()
}
