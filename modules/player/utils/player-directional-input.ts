import { playerInputDeviceNoteGameplayInput } from "@modules/player/utils/player-input-device"
import { playerIsGameplayInputBlockedFromDocument } from "@modules/player/utils/player-is-gameplay-input-blocked"

/** Device-neutral cardinal step (keyboard, touch, gamepad). */
export type PlayerInputDirection = "up" | "down" | "left" | "right"

export type PlayerDirectionalInputSource = "keyboard" | "touch" | "gamepad"

export type PlayerDirectionalInputPending = {
  clear: (source?: PlayerDirectionalInputSource) => void
  hasPending: () => boolean
  peekPending: () => PlayerInputDirection | null
  peekPendingSource: () => PlayerDirectionalInputSource | null
  submit: (
    direction: PlayerInputDirection,
    source?: PlayerDirectionalInputSource
  ) => void
  tryConsumeWhenReady: (
    isReady: () => boolean,
    canApplyDirection: (direction: PlayerInputDirection) => boolean
  ) => PlayerInputDirection | null
}

/** Latest cardinal wins; at most one pending roll between idle windows. */
export function playerCreateDirectionalInputPending(): PlayerDirectionalInputPending {
  let pending: PlayerInputDirection | null = null
  let pendingSource: PlayerDirectionalInputSource | null = null

  return {
    clear(source) {
      if (source !== undefined && pendingSource !== source) {
        return
      }

      pending = null
      pendingSource = null
    },

    hasPending() {
      return pending !== null
    },

    peekPending() {
      return pending
    },

    peekPendingSource() {
      return pendingSource
    },

    submit(direction, source) {
      pending = direction
      pendingSource = source ?? null
    },

    tryConsumeWhenReady(isReady, canApplyDirection) {
      if (!isReady() || pending === null) {
        return null
      }

      const direction = pending
      if (!canApplyDirection(direction)) {
        pending = null
        pendingSource = null
        return null
      }

      pending = null
      pendingSource = null
      return direction
    },
  }
}

const directionalInputPending = playerCreateDirectionalInputPending()

export function playerDirectionalInputClear(
  source?: PlayerDirectionalInputSource
): void {
  directionalInputPending.clear(source)
}

export function playerDirectionalInputPeekPendingSource(): PlayerDirectionalInputSource | null {
  return directionalInputPending.peekPendingSource()
}

export function playerDirectionalInputHasPending(): boolean {
  return directionalInputPending.hasPending()
}

export function playerDirectionalInputPeekPending(): PlayerInputDirection | null {
  return directionalInputPending.peekPending()
}

export function playerDirectionalInputSubmit(
  direction: PlayerInputDirection,
  source?: PlayerDirectionalInputSource
): void {
  if (playerIsGameplayInputBlockedFromDocument()) {
    return
  }

  directionalInputPending.submit(direction, source)

  if (source) {
    playerInputDeviceNoteGameplayInput(source)
  }
}

export function playerDirectionalInputTryConsumeWhenReady(
  isReady: () => boolean,
  canApplyDirection: (direction: PlayerInputDirection) => boolean
): PlayerInputDirection | null {
  if (playerIsGameplayInputBlockedFromDocument()) {
    directionalInputPending.clear()
    return null
  }

  return directionalInputPending.tryConsumeWhenReady(isReady, canApplyDirection)
}
