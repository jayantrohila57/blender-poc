import { playerIsFormInputTarget } from "@modules/player/utils/player-is-form-input-target"

export type PlayerInputDirection = "up" | "down" | "left" | "right"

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

const pressCount: Record<PlayerInputDirection, number> = {
  down: 0,
  left: 0,
  right: 0,
  up: 0,
}

let rollQueued = false

function directionFromKey(event: KeyboardEvent): PlayerInputDirection | null {
  return KEY_CODE_TO_DIRECTION[event.code] ?? null
}

export function playerKeyboardInputHandleKeyDown(event: KeyboardEvent): void {
  if (
    event.defaultPrevented ||
    event.repeat ||
    playerIsFormInputTarget(event.target)
  ) {
    return
  }

  const direction = directionFromKey(event)
  if (!direction) {
    return
  }

  event.preventDefault()
  pressCount[direction] += 1
  rollQueued = true
}

export function playerKeyboardInputHandleKeyUp(event: KeyboardEvent): void {
  if (playerIsFormInputTarget(event.target)) {
    return
  }

  const direction = directionFromKey(event)
  if (!direction) {
    return
  }

  event.preventDefault()
  pressCount[direction] = Math.max(0, pressCount[direction] - 1)
}

export function playerKeyboardInputClear(): void {
  pressCount.down = 0
  pressCount.left = 0
  pressCount.right = 0
  pressCount.up = 0
  rollQueued = false
}

/** One roll per key press (ignores held-key repeat). */
export function playerKeyboardInputTakeQueuedRoll(): PlayerInputDirection | null {
  return playerKeyboardInputTakeQueuedRollIf(() => true)
}

/** Consume the queued roll only when the direction passes validation (e.g. world bounds). */
export function playerKeyboardInputTakeQueuedRollIf(
  canRoll: (direction: PlayerInputDirection) => boolean
): PlayerInputDirection | null {
  if (!rollQueued) {
    return null
  }

  const direction = playerKeyboardInputCardinalDirection()
  if (!direction) {
    rollQueued = false
    return null
  }

  if (!canRoll(direction)) {
    rollQueued = false
    return null
  }

  rollQueued = false
  return direction
}

/** Normalized planar input: `x` strafe (right positive), `z` forward (camera-up positive). */
export function playerKeyboardInputPlanarAxes(): { x: number; z: number } {
  const forward = (pressCount.up > 0 ? 1 : 0) - (pressCount.down > 0 ? 1 : 0)
  const strafe = (pressCount.right > 0 ? 1 : 0) - (pressCount.left > 0 ? 1 : 0)
  const length = Math.hypot(strafe, forward)

  if (length === 0) {
    return { x: 0, z: 0 }
  }

  return { x: strafe / length, z: forward / length }
}

export function playerKeyboardInputCardinalDirection(): PlayerInputDirection | null {
  const forward = (pressCount.up > 0 ? 1 : 0) - (pressCount.down > 0 ? 1 : 0)
  const strafe = (pressCount.right > 0 ? 1 : 0) - (pressCount.left > 0 ? 1 : 0)

  if (forward === 0 && strafe === 0) {
    return null
  }

  if (forward !== 0 && strafe !== 0) {
    return null
  }

  if (forward > 0) {
    return "up"
  }

  if (forward < 0) {
    return "down"
  }

  if (strafe > 0) {
    return "right"
  }

  return "left"
}
