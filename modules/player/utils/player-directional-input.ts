import { playerIsGameplayInputBlockedFromDocument } from "@modules/player/utils/player-is-gameplay-input-blocked"

/** Device-neutral cardinal step (keyboard, future touch/gamepad). */
export type PlayerInputDirection = "up" | "down" | "left" | "right"

export type PlayerDirectionalInputPending = {
  clear: () => void
  hasPending: () => boolean
  peekPending: () => PlayerInputDirection | null
  submit: (direction: PlayerInputDirection) => void
  tryConsumeWhenReady: (
    isReady: () => boolean,
    canApplyDirection: (direction: PlayerInputDirection) => boolean
  ) => PlayerInputDirection | null
}

/** Latest cardinal wins; at most one pending roll between idle windows. */
export function playerCreateDirectionalInputPending(): PlayerDirectionalInputPending {
  let pending: PlayerInputDirection | null = null

  return {
    clear() {
      pending = null
    },

    hasPending() {
      return pending !== null
    },

    peekPending() {
      return pending
    },

    submit(direction) {
      pending = direction
    },

    tryConsumeWhenReady(isReady, canApplyDirection) {
      if (!isReady() || pending === null) {
        return null
      }

      const direction = pending
      if (!canApplyDirection(direction)) {
        pending = null
        return null
      }

      pending = null
      return direction
    },
  }
}

const directionalInputPending = playerCreateDirectionalInputPending()

export function playerDirectionalInputClear(): void {
  directionalInputPending.clear()
}

export function playerDirectionalInputHasPending(): boolean {
  return directionalInputPending.hasPending()
}

export function playerDirectionalInputPeekPending(): PlayerInputDirection | null {
  return directionalInputPending.peekPending()
}

export function playerDirectionalInputSubmit(
  direction: PlayerInputDirection
): void {
  if (playerIsGameplayInputBlockedFromDocument()) {
    return
  }

  directionalInputPending.submit(direction)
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
