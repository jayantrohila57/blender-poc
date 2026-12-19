import type { PlayerMotion } from "@modules/player/player.types"
import { usePlayerTuning } from "@modules/player/stores/player-store"
import { playerInputDeviceNoteGameplayInput } from "@modules/player/utils/player-input-device"
import { playerIsGameplayInputBlockedFromDocument } from "@modules/player/utils/player-is-gameplay-input-blocked"

/** Device-neutral cardinal step (keyboard, touch, gamepad). */
export type PlayerInputDirection = "up" | "down" | "left" | "right"
export type PlayerAction = PlayerInputDirection | "jump"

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
const held = new Map<
  string,
  { direction: PlayerInputDirection; source: PlayerDirectionalInputSource }
>()
let jump: {
  source: PlayerDirectionalInputSource
  seconds: number
  direction: PlayerInputDirection | null
} | null = null

export function playerHeldDirection(): PlayerInputDirection | null {
  let direction: PlayerInputDirection | null = null
  for (const entry of held.values()) direction = entry.direction
  return direction
}

export function playerPress(
  action: PlayerAction,
  source: PlayerDirectionalInputSource,
  id: string
) {
  if (playerIsGameplayInputBlockedFromDocument()) return
  if (action === "jump") {
    jump = {
      source,
      seconds: usePlayerTuning.getState().jumpBufferMs / 1000,
      direction: playerHeldDirection(),
    }
    playerInputDeviceNoteGameplayInput(source)
    return
  }
  const key = `${source}:${id}`
  if (held.has(key)) return
  held.set(key, { direction: action, source })
  playerDirectionalInputSubmit(action, source)
}

export function playerRelease(
  source: PlayerDirectionalInputSource,
  id: string
) {
  held.delete(`${source}:${id}`)
}

const noInput = { jump: false, direction: null }

function consumeJump(eligible: boolean, dt: number) {
  if (!jump) return null
  if (eligible) {
    const intent = jump
    jump = null
    return intent
  }
  jump.seconds -= dt
  if (jump.seconds < 0) jump = null
  return null
}

export function playerReadMotionInput(
  motion: PlayerMotion,
  eligible: boolean,
  dt: number
) {
  if (!held.size && !jump && !directionalInputPending.hasPending())
    return noInput
  if (playerIsGameplayInputBlockedFromDocument()) {
    playerDirectionalInputClear()
    return noInput
  }
  const launch = consumeJump(eligible, dt)
  if (motion.phase === "rolling" || motion.phase === "climbing") return noInput
  const edge = directionalInputPending.peekPending()
  directionalInputPending.clear()
  const direction = edge ?? playerHeldDirection()
  if (launch) return { jump: true, direction: direction ?? launch.direction }
  if (motion.phase === "jumping" || motion.phase === "falling")
    return { jump: false, direction: edge }
  return { jump: false, direction }
}

export function playerDirectionalInputClear(
  source?: PlayerDirectionalInputSource
): void {
  directionalInputPending.clear(source)
  if (!source || jump?.source === source) jump = null
  if (!source) held.clear()
  else
    for (const [key, entry] of held)
      if (entry.source === source) held.delete(key)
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
