import { PLAYER_GAMEPAD_STANDARD } from "@modules/player/player-gamepad.constants"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"

export type PlayerGamepadButtonReading = Readonly<{
  pressed: boolean
  value: number
}>

/** Minimal gamepad reading for polling and unit tests (not the live `Gamepad` interface). */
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
  return {
    axes: pad.axes,
    buttons: pad.buttons.map((button) => ({
      pressed: button.pressed,
      value: button.value,
    })),
    connected: pad.connected,
    id: pad.id,
    index: pad.index,
    mapping: pad.mapping,
  }
}

export function playerGamepadReadDpadDirections(
  snapshot: PlayerGamepadSnapshot
): PlayerInputDirection[] {
  const { dpadButtons } = PLAYER_GAMEPAD_STANDARD
  const directions: PlayerInputDirection[] = []
  const up = snapshot.buttons[dpadButtons.up]
  const down = snapshot.buttons[dpadButtons.down]
  const left = snapshot.buttons[dpadButtons.left]
  const right = snapshot.buttons[dpadButtons.right]

  if (up?.pressed || (up?.value ?? 0) > 0.5) {
    directions.push("up")
  }
  if (down?.pressed || (down?.value ?? 0) > 0.5) {
    directions.push("down")
  }
  if (left?.pressed || (left?.value ?? 0) > 0.5) {
    directions.push("left")
  }
  if (right?.pressed || (right?.value ?? 0) > 0.5) {
    directions.push("right")
  }

  return directions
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

function playerGamepadStickDominantCardinal(x: number, y: number): PlayerInputDirection {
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
  const x =
    snapshot.axes[PLAYER_GAMEPAD_STANDARD.leftStickAxes.x] ?? 0
  const y =
    snapshot.axes[PLAYER_GAMEPAD_STANDARD.leftStickAxes.y] ?? 0

  if (latch.latched) {
    const latched = latch.latched
    if (
      playerGamepadStickLatchStillActive(
        latched,
        x,
        y,
        options.exitThreshold
      )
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
  options?: PlayerGamepadDirectionCollectOptions
): Set<PlayerInputDirection> {
  const active = new Set<PlayerInputDirection>()
  if (options?.useDpad !== false) {
    for (const direction of playerGamepadReadDpadDirections(snapshot)) {
      active.add(direction)
    }
  }

  if (options?.useLeftStick !== false) {
    const stick = playerGamepadResolveStickCardinal(
      snapshot,
      latch,
      options?.stickThresholds
    )
    if (stick) {
      active.add(stick)
    }
  }

  return active
}