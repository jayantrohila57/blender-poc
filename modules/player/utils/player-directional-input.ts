import type { PlayerMotion } from "@modules/player/player.types"
import {
  usePlayerStore,
  usePlayerTuning,
} from "@modules/player/stores/player-store"
import { playerInputDeviceNoteGameplayInput } from "@modules/player/utils/player-input-device"
import {
  playerIsGameplayInputBlockedFromDocument,
  playerSubscribeInputGate,
} from "@modules/player/utils/player-is-gameplay-input-blocked"

/** Device-neutral cardinal step (keyboard, touch, gamepad). */
export type PlayerInputDirection = "up" | "down" | "left" | "right"
export type PlayerAction = PlayerInputDirection | "jump"

export type PlayerMotionInput = {
  direction: PlayerInputDirection | null
  jump: boolean
  rising?: boolean
}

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
        return null
      }

      pending = null
      pendingSource = null
      return direction
    },
  }
}

const directionalInputPending = playerCreateDirectionalInputPending()
type HeldDirection = {
  action: PlayerInputDirection
  source: PlayerDirectionalInputSource
}
type HeldAction =
  HeldDirection | { action: "jump"; source: PlayerDirectionalInputSource }
const held = new Map<string, HeldAction>()
let jump: {
  source: PlayerDirectionalInputSource
  seconds: number
  heading: HeldDirection | null
} | null = null

export function playerHeldDirection(): PlayerInputDirection | null {
  return snapshot.heading?.action ?? null
}

function readInput() {
  const pressed = new Set<PlayerAction>()
  const sources = new Set<PlayerDirectionalInputSource>()
  let heading: HeldDirection | null = null
  for (const entry of held.values()) {
    pressed.add(entry.action)
    sources.add(entry.source)
    if (entry.action !== "jump") heading = entry
  }
  return {
    heading,
    pressed: [...pressed],
    sources: [...sources],
    direction: directionalInputPending.peekPending(),
    directionSource: directionalInputPending.peekPendingSource(),
    jumpSource: jump?.source ?? null,
  } as const
}

const listeners = new Set<() => void>()
let snapshot = readInput()

export function playerPeekInput() {
  return snapshot
}

export function playerSubscribeInput(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

// Publish only control edges and buffer changes, never the jump countdown.
function publishInput(source?: PlayerDirectionalInputSource) {
  snapshot = readInput()
  if (source) playerInputDeviceNoteGameplayInput(source)
  for (const listener of listeners) listener()
}

playerSubscribeInputGate((blocked) => {
  if (blocked) playerDirectionalInputClear()
})

export function playerPress(
  action: PlayerAction,
  source: PlayerDirectionalInputSource,
  id: string
) {
  if (playerIsGameplayInputBlockedFromDocument()) {
    playerDirectionalInputClear()
    return
  }
  const key = `${source}:${id}`
  if (held.has(key)) return
  held.set(key, { action, source })
  if (action === "jump") {
    const motion = usePlayerStore.getState().motion
    const rollingHeading =
      motion.phase === "rolling" || motion.phase === "climbing"
        ? { action: motion.direction, source }
        : null
    jump = {
      source,
      seconds: usePlayerTuning.getState().jumpBufferMs / 1000,
      heading: snapshot.heading ?? rollingHeading,
    }
  } else {
    directionalInputPending.submit(action, source)
  }
  publishInput(source)
}

export function playerRelease(
  source: PlayerDirectionalInputSource,
  id: string
) {
  if (held.delete(`${source}:${id}`)) publishInput()
}

const noInput: PlayerMotionInput = { jump: false, direction: null }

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

function playerPeekDirectionInput(
  motion: PlayerMotion,
  locked: boolean,
  swimming: boolean
) {
  const crossing =
    swimming && motion.phase === "swimming" && motion.segment !== null
  const edge = locked || crossing ? null : directionalInputPending.peekPending()
  if (edge) directionalInputPending.clear()
  return { edge, direction: edge ?? playerHeldDirection() }
}

function playerReadSwimInput(
  launch: ReturnType<typeof consumeJump>,
  rising: boolean,
  direction: PlayerInputDirection | null
): PlayerMotionInput {
  return {
    jump: launch !== null,
    rising,
    direction: direction ?? launch?.heading?.action ?? null,
  }
}

export function playerReadMotionInput(
  motion: PlayerMotion,
  eligible: boolean,
  dt: number
): PlayerMotionInput {
  const swimming = motion.phase === "swimming"
  const rising = swimming && snapshot.pressed.includes("jump")
  if (
    !snapshot.heading &&
    !jump &&
    !directionalInputPending.hasPending() &&
    !rising
  )
    return noInput
  if (playerIsGameplayInputBlockedFromDocument()) {
    playerDirectionalInputClear()
    return noInput
  }
  const locked = motion.phase === "rolling" || motion.phase === "climbing"
  const buffered = jump
  const launch = consumeJump(eligible, dt)
  const { edge, direction } = playerPeekDirectionInput(motion, locked, swimming)
  if (edge || buffered !== jump) publishInput()
  if (locked) return noInput
  if (swimming) return playerReadSwimInput(launch, rising, direction)
  if (launch)
    return {
      jump: true,
      direction: direction ?? launch.heading?.action ?? null,
    }
  if (motion.phase === "jumping" || motion.phase === "falling")
    return { jump: false, direction: edge }
  return { jump: false, direction }
}

/** Drop buffered jump intent without clearing movement keys. */
export function playerRejectJumpBuffer(): void {
  if (!jump) return
  jump = null
  publishInput()
}

export function playerDirectionalInputClear(
  source?: PlayerDirectionalInputSource
): void {
  if (!held.size && !jump && !directionalInputPending.hasPending()) return
  const count = held.size
  directionalInputPending.clear(source)
  if (!source || jump?.source === source) jump = null
  else if (jump?.heading?.source === source) jump.heading = null
  if (!source) held.clear()
  else
    for (const [key, entry] of held)
      if (entry.source === source) held.delete(key)
  if (
    count !== held.size ||
    snapshot.direction !== directionalInputPending.peekPending() ||
    snapshot.jumpSource !== (jump?.source ?? null)
  )
    publishInput()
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
    playerDirectionalInputClear()
    return
  }

  directionalInputPending.submit(direction, source)
  publishInput(source)
}

export function playerDirectionalInputTryConsumeWhenReady(
  isReady: () => boolean,
  canApplyDirection: (direction: PlayerInputDirection) => boolean
): PlayerInputDirection | null {
  if (playerIsGameplayInputBlockedFromDocument()) {
    playerDirectionalInputClear()
    return null
  }

  const result = directionalInputPending.tryConsumeWhenReady(
    isReady,
    canApplyDirection
  )
  if (snapshot.direction && !directionalInputPending.hasPending())
    publishInput()
  return result
}
