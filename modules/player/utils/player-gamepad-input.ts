import { PLAYER_INPUT_E2E_ENABLED } from "@modules/player/player-input-e2e.constants"
import {
  PLAYER_GAMEPAD_POLL,
  PLAYER_GAMEPAD_STANDARD,
} from "@modules/player/player-gamepad.constants"
import {
  type PlayerInputDirection,
  playerDirectionalInputClear,
  playerDirectionalInputSubmit,
} from "@modules/player/utils/player-directional-input"
import { playerInputDeviceSyncGamepadConnectionCount } from "@modules/player/utils/player-input-device"
import {
  type PlayerGamepadSnapshot,
  type PlayerGamepadStickLatch,
  playerGamepadCollectActiveDirections,
  playerGamepadSnapshotFromGamepad,
} from "@modules/player/utils/player-gamepad-snapshot"
import { playerGamepadStickThresholdsFromDeadZone } from "@modules/player/utils/player-gamepad-dead-zone"
import { playerInputPreferencesPeekGamepad } from "@modules/player/utils/player-input-preferences"
import { playerIsGameplayInputBlockedFromDocument } from "@modules/player/utils/player-is-gameplay-input-blocked"

export type { PlayerGamepadSnapshot } from "@modules/player/utils/player-gamepad-snapshot"

const engagedDirections = new Set<PlayerInputDirection>()
const stickLatch: PlayerGamepadStickLatch = { latched: null }
let activeGamepadIndex: number | null = null
let lastPolledPadIndex: number | null = null
let requireHardwareQuiescence = false
let wasGameplayBlocked = false
let lastConnectedPadInfo: Readonly<{
  id: string
  index: number
  mapping: string
}> | null = null

declare global {
  interface Window {
    __PLAYER_GAMEPAD_TEST_SNAPSHOT__?: PlayerGamepadSnapshot | null
  }
}

export function playerGamepadInputIsTestInjectionEnabled(): boolean {
  return PLAYER_INPUT_E2E_ENABLED
}

export function playerGamepadInputResetState(): void {
  engagedDirections.clear()
  stickLatch.latched = null
  activeGamepadIndex = null
  lastPolledPadIndex = null
  requireHardwareQuiescence = false
  wasGameplayBlocked = false
  lastConnectedPadInfo = null
}

export function playerGamepadInputPeekConnectedPadInfo(): Readonly<{
  id: string
  index: number
  mapping: string
}> | null {
  return lastConnectedPadInfo
}

export function playerGamepadInputActiveGamepadIndex(): number | null {
  return activeGamepadIndex
}

export function playerGamepadInputRequiresHardwareQuiescence(): boolean {
  return requireHardwareQuiescence
}

export function playerGamepadInputIsDirectionEngaged(
  direction: PlayerInputDirection
): boolean {
  return engagedDirections.has(direction)
}

export function playerGamepadInputRequireHardwareQuiescence(): void {
  requireHardwareQuiescence = true
  engagedDirections.clear()
  stickLatch.latched = null
  playerDirectionalInputClear("gamepad")
}

function playerGamepadInputIsolatePadSwitch(nextIndex: number): void {
  if (lastPolledPadIndex === null || lastPolledPadIndex === nextIndex) {
    return
  }

  playerGamepadInputRequireHardwareQuiescence()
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
  activeDirections: ReadonlySet<PlayerInputDirection>,
  options: Readonly<{ allowSubmit: boolean }>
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
      if (options.allowSubmit) {
        playerDirectionalInputSubmit(direction, "gamepad")
      }
    }
  }
}

export function playerGamepadInputPollSnapshot(
  snapshot: PlayerGamepadSnapshot | null
): void {
  const blocked = playerIsGameplayInputBlockedFromDocument()

  if (blocked) {
    wasGameplayBlocked = true
    engagedDirections.clear()
    stickLatch.latched = null
    requireHardwareQuiescence = true
    playerDirectionalInputClear("gamepad")
    return
  }

  if (wasGameplayBlocked) {
    wasGameplayBlocked = false
    requireHardwareQuiescence = true
    engagedDirections.clear()
    stickLatch.latched = null
  }

  if (!snapshot?.connected) {
    lastPolledPadIndex = null
    engagedDirections.clear()
    stickLatch.latched = null
    activeGamepadIndex = null
    lastConnectedPadInfo = null
    playerDirectionalInputClear("gamepad")
    return
  }

  playerGamepadInputIsolatePadSwitch(snapshot.index)
  activeGamepadIndex = snapshot.index
  lastPolledPadIndex = snapshot.index
  lastConnectedPadInfo = {
    id: snapshot.id,
    index: snapshot.index,
    mapping: snapshot.mapping,
  }

  const gamepadPrefs = playerInputPreferencesPeekGamepad()
  const active = playerGamepadCollectActiveDirections(snapshot, stickLatch, {
    stickThresholds: playerGamepadStickThresholdsFromDeadZone(
      gamepadPrefs.deadZone
    ),
    useDpad: gamepadPrefs.useDpad,
    useLeftStick: gamepadPrefs.useLeftStick,
  })
  const allowSubmit = !requireHardwareQuiescence
  playerGamepadInputApplyActiveDirections(active, { allowSubmit })

  if (requireHardwareQuiescence && active.size === 0) {
    requireHardwareQuiescence = false
  }
}

function playerGamepadInputShouldIgnoreBackgroundPoll(): boolean {
  if (typeof document === "undefined") {
    return false
  }

  return document.visibilityState === "hidden"
}

export function playerGamepadInputPoll(
  readGamepads: () => readonly (Gamepad | null)[]
): void {
  if (playerGamepadInputShouldIgnoreBackgroundPoll()) {
    engagedDirections.clear()
    stickLatch.latched = null
    playerDirectionalInputClear("gamepad")
    return
  }

  const pads = readGamepads()
  const connectedCount = pads.filter((pad) => pad?.connected).length

  playerInputDeviceSyncGamepadConnectionCount(connectedCount)

  if (
    playerGamepadInputIsTestInjectionEnabled() &&
    typeof window !== "undefined" &&
    "__PLAYER_GAMEPAD_TEST_SNAPSHOT__" in window
  ) {
    playerGamepadInputPollSnapshot(
      window.__PLAYER_GAMEPAD_TEST_SNAPSHOT__ ?? null
    )
    return
  }

  const selected = playerGamepadInputSelectPad(pads)
  playerGamepadInputPollSnapshot(
    selected ? playerGamepadSnapshotFromGamepad(selected) : null
  )
}

export function playerGamepadInputHandleDisconnect(disconnectedIndex: number): void {
  if (activeGamepadIndex !== disconnectedIndex) {
    return
  }

  playerGamepadInputClear()
  playerGamepadInputRequireHardwareQuiescence()
}

export function playerGamepadInputClear(): void {
  engagedDirections.clear()
  stickLatch.latched = null
  activeGamepadIndex = null
  lastPolledPadIndex = null
  requireHardwareQuiescence = true
  wasGameplayBlocked = false
  playerDirectionalInputClear("gamepad")
}