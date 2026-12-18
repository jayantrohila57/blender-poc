import {
  PLAYER_GAMEPAD_POLL,
  PLAYER_GAMEPAD_STANDARD,
} from "@modules/player/player-gamepad.constants"
import {
  type PlayerInputDirection,
  playerDirectionalInputClear,
  playerDirectionalInputSubmit,
} from "@modules/player/utils/player-directional-input"
import {
  type PlayerGamepadSnapshot,
  type PlayerGamepadStickLatch,
  playerGamepadCollectActiveDirections,
  playerGamepadSnapshotFromGamepad,
} from "@modules/player/utils/player-gamepad-snapshot"
import { playerIsGameplayInputBlockedFromDocument } from "@modules/player/utils/player-is-gameplay-input-blocked"

export type { PlayerGamepadSnapshot } from "@modules/player/utils/player-gamepad-snapshot"

const engagedDirections = new Set<PlayerInputDirection>()
const stickLatch: PlayerGamepadStickLatch = { latched: null }
let activeGamepadIndex: number | null = null

declare global {
  interface Window {
    __PLAYER_GAMEPAD_TEST_SNAPSHOT__?: PlayerGamepadSnapshot | null
  }
}

export function playerGamepadInputResetState(): void {
  engagedDirections.clear()
  stickLatch.latched = null
  activeGamepadIndex = null
}

export function playerGamepadInputActiveGamepadIndex(): number | null {
  return activeGamepadIndex
}

export function playerGamepadInputIsDirectionEngaged(
  direction: PlayerInputDirection
): boolean {
  return engagedDirections.has(direction)
}

function playerGamepadInputSelectPad(
  gamepads: readonly (Gamepad | null)[]
): Gamepad | null {
  const connected = gamepads.filter((pad): pad is Gamepad => Boolean(pad?.connected))

  if (connected.length === 0) {
    return null
  }

  if (PLAYER_GAMEPAD_POLL.preferStandardMapping) {
    const standard = connected.find(
      (pad) => pad.mapping === PLAYER_GAMEPAD_STANDARD.mappingId
    )
    if (standard) {
      return standard
    }
  }

  if (
    activeGamepadIndex !== null &&
    connected.some((pad) => pad.index === activeGamepadIndex)
  ) {
    /* v8 ignore next -- `some` above guarantees a matching pad */
    return connected.find((pad) => pad.index === activeGamepadIndex) ?? null
  }

  /* v8 ignore next -- `connected.length` checked above */
  return connected[0] ?? null
}

export function playerGamepadInputApplyActiveDirections(
  activeDirections: ReadonlySet<PlayerInputDirection>
): void {
  const ordered: PlayerInputDirection[] = ["up", "down", "left", "right"]

  for (const direction of ordered) {
    if (!activeDirections.has(direction)) {
      if (engagedDirections.has(direction)) {
        engagedDirections.delete(direction)
      }
      continue
    }

    if (!engagedDirections.has(direction)) {
      engagedDirections.add(direction)
      playerDirectionalInputSubmit(direction, "gamepad")
    }
  }
}

export function playerGamepadInputPollSnapshot(
  snapshot: PlayerGamepadSnapshot | null
): void {
  if (playerIsGameplayInputBlockedFromDocument()) {
    engagedDirections.clear()
    stickLatch.latched = null
    playerDirectionalInputClear("gamepad")
    return
  }

  if (!snapshot?.connected) {
    playerGamepadInputClear()
    return
  }

  activeGamepadIndex = snapshot.index
  const active = playerGamepadCollectActiveDirections(snapshot, stickLatch)
  playerGamepadInputApplyActiveDirections(active)
}

export function playerGamepadInputPoll(
  readGamepads: () => readonly (Gamepad | null)[]
): void {
  if (typeof window !== "undefined" && window.__PLAYER_GAMEPAD_TEST_SNAPSHOT__) {
    playerGamepadInputPollSnapshot(window.__PLAYER_GAMEPAD_TEST_SNAPSHOT__)
    return
  }

  const selected = playerGamepadInputSelectPad(readGamepads())
  playerGamepadInputPollSnapshot(
    selected ? playerGamepadSnapshotFromGamepad(selected) : null
  )
}

export function playerGamepadInputHandleDisconnect(disconnectedIndex: number): void {
  if (activeGamepadIndex !== disconnectedIndex) {
    return
  }

  playerGamepadInputClear()
}

export function playerGamepadInputClear(): void {
  engagedDirections.clear()
  stickLatch.latched = null
  activeGamepadIndex = null
  playerDirectionalInputClear("gamepad")
}