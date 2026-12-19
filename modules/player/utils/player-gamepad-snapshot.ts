import { PLAYER_GAMEPAD_STANDARD } from "@modules/player/player-gamepad.constants"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"

export type PlayerGamepadButtonReading = Readonly<{
  pressed: boolean
  value: number
}>

/** Read the browser's immutable button data directly during this poll. */
export type PlayerGamepadSnapshot = Readonly<{
  axes: readonly number[]
  buttons: readonly PlayerGamepadButtonReading[]
  connected: boolean
  id: string
  index: number
  mapping: string
}>

export type PlayerGamepadStickLatch = {
  latched: PlayerInputDirection | null
}

export function playerGamepadSnapshotFromGamepad(
  pad: Gamepad
): PlayerGamepadSnapshot {
  return pad
}

function playerGamepadReadDpadDirections(
  snapshot: PlayerGamepadSnapshot,
  directions: Set<PlayerInputDirection>
) {
  const { dpadButtons } = PLAYER_GAMEPAD_STANDARD
  const up = snapshot.buttons[dpadButtons.up]
  const down = snapshot.buttons[dpadButtons.down]
  const left = snapshot.buttons[dpadButtons.left]
  const right = snapshot.buttons[dpadButtons.right]

  if (up?.pressed || (up?.value ?? 0) > 0.5) {
    directions.add("up")
  }
  if (down?.pressed || (down?.value ?? 0) > 0.5) {
    directions.add("down")
  }
  if (left?.pressed || (left?.value ?? 0) > 0.5) {
    directions.add("left")
  }
  if (right?.pressed || (right?.value ?? 0) > 0.5) {
    directions.add("right")
  }
}

function playerGamepadStickLatchStillActive(
  latched: PlayerInputDirection,
  x: number,
  y: number,
  exitThreshold: number
): boolean {
  switch (latched) {
    case "left":
      return x <= -exitThreshold
    case "right":
      return x >= exitThreshold
    case "up":
      return y <= -exitThreshold
    case "down":
      return y >= exitThreshold
  }
}

function playerGamepadStickDominantCardinal(
  x: number,
  y: number
): PlayerInputDirection {
  const absX = Math.abs(x)
  const absY = Math.abs(y)
  return absX > absY ? (x > 0 ? "right" : "left") : y > 0 ? "down" : "up"
}

export function playerGamepadResolveStickCardinal(
  snapshot: PlayerGamepadSnapshot,
  latch: PlayerGamepadStickLatch,
  options: {
    enterThreshold: number
    exitThreshold: number
  } = {
    enterThreshold: PLAYER_GAMEPAD_STANDARD.stickEnterThreshold,
    exitThreshold: PLAYER_GAMEPAD_STANDARD.stickExitThreshold,
  }
): PlayerInputDirection | null {
  const x = snapshot.axes[PLAYER_GAMEPAD_STANDARD.leftStickAxes.x] ?? 0
  const y = snapshot.axes[PLAYER_GAMEPAD_STANDARD.leftStickAxes.y] ?? 0

  if (latch.latched) {
    const latched = latch.latched
    if (
      playerGamepadStickLatchStillActive(latched, x, y, options.exitThreshold)
    ) {
      return latched
    }

    latch.latched = null
  }

  if (Math.max(Math.abs(x), Math.abs(y)) < options.enterThreshold) {
    return null
  }

  const direction = playerGamepadStickDominantCardinal(x, y)
  latch.latched = direction
  return direction
}

export type PlayerGamepadDirectionCollectOptions = Readonly<{
  stickThresholds: Readonly<{ enterThreshold: number; exitThreshold: number }>
  useDpad: boolean
  useLeftStick: boolean
}>

export function playerGamepadCollectActiveDirections(
  snapshot: PlayerGamepadSnapshot,
  latch: PlayerGamepadStickLatch,
  options: PlayerGamepadDirectionCollectOptions,
  active: Set<PlayerInputDirection>
): Set<PlayerInputDirection> {
  active.clear()
  if (options.useDpad) playerGamepadReadDpadDirections(snapshot, active)

  if (options.useLeftStick) {
    const stick = playerGamepadResolveStickCardinal(
      snapshot,
      latch,
      options.stickThresholds
    )
    if (stick) {
      active.add(stick)
    }
  }

  return active
}
