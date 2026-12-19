import {
  PLAYER_GAMEPAD_POLL,
  PLAYER_GAMEPAD_STANDARD,
} from "@modules/player/player-gamepad.constants"
import {
  type PlayerInputDirection,
  playerDirectionalInputClear,
  playerPress,
  playerRelease,
} from "@modules/player/utils/player-directional-input"
import { playerGamepadStickThresholdsFromDeadZone } from "@modules/player/utils/player-gamepad-dead-zone"
import {
  type PlayerGamepadSnapshot,
  type PlayerGamepadStickLatch,
  playerGamepadCollectActiveDirections,
  playerGamepadSnapshotFromGamepad,
} from "@modules/player/utils/player-gamepad-snapshot"
import { playerInputDeviceSyncGamepadConnectionCount } from "@modules/player/utils/player-input-device"
import { playerInputPreferencesPeekGamepad } from "@modules/player/utils/player-input-preferences"
import { playerIsGameplayInputBlockedFromDocument } from "@modules/player/utils/player-is-gameplay-input-blocked"

export type { PlayerGamepadSnapshot } from "@modules/player/utils/player-gamepad-snapshot"

const engagedDirections = new Set<PlayerInputDirection>()
const activeDirectionsScratch = new Set<PlayerInputDirection>()
let padPreferences = playerInputPreferencesPeekGamepad()
let padOptions = {
  ...padPreferences,
  stickThresholds: playerGamepadStickThresholdsFromDeadZone(
    padPreferences.deadZone
  ),
}
let jumpHeld = false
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

export function playerGamepadInputResetState(): void {
  playerDirectionalInputClear("gamepad")
  jumpHeld = false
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
  jumpHeld = false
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

const ordered: PlayerInputDirection[] = ["up", "down", "left", "right"]

function playerGamepadInputApplyActiveDirections(
  activeDirections: ReadonlySet<PlayerInputDirection>,
  allowSubmit: boolean
): void {
  for (const direction of ordered) {
    if (!activeDirections.has(direction)) {
      if (engagedDirections.has(direction)) {
        engagedDirections.delete(direction)
        playerRelease("gamepad", direction)
      }
      continue
    }

    if (!engagedDirections.has(direction)) {
      engagedDirections.add(direction)
      if (allowSubmit) {
        playerPress(direction, "gamepad", direction)
      }
    }
  }
}

export function playerGamepadInputPollSnapshot(
  snapshot: PlayerGamepadSnapshot | null
): void {
  if (!snapshot?.connected) {
    if (activeGamepadIndex !== null) playerGamepadInputClear()
    return
  }
  const blocked = playerIsGameplayInputBlockedFromDocument()

  if (blocked) {
    wasGameplayBlocked = true
    playerGamepadInputRequireHardwareQuiescence()
    return
  }

  if (wasGameplayBlocked) {
    wasGameplayBlocked = false
    requireHardwareQuiescence = true
    engagedDirections.clear()
    stickLatch.latched = null
  }

  playerGamepadInputIsolatePadSwitch(snapshot.index)
  activeGamepadIndex = snapshot.index
  lastPolledPadIndex = snapshot.index
  if (
    lastConnectedPadInfo?.index !== snapshot.index ||
    lastConnectedPadInfo.id !== snapshot.id
  )
    lastConnectedPadInfo = {
      id: snapshot.id,
      index: snapshot.index,
      mapping: snapshot.mapping,
    }

  const gamepadPrefs = playerInputPreferencesPeekGamepad()
  if (gamepadPrefs !== padPreferences) {
    padPreferences = gamepadPrefs
    padOptions = {
      ...gamepadPrefs,
      stickThresholds: playerGamepadStickThresholdsFromDeadZone(
        gamepadPrefs.deadZone
      ),
    }
  }
  const active = playerGamepadCollectActiveDirections(
    snapshot,
    stickLatch,
    padOptions,
    activeDirectionsScratch
  )
  const allowSubmit = !requireHardwareQuiescence
  playerGamepadInputApplyActiveDirections(active, allowSubmit)

  const button = snapshot.buttons[gamepadPrefs.jumpButton]
  const pressed = Boolean(button?.pressed || (button?.value ?? 0) > 0.5)
  if (allowSubmit && pressed && !jumpHeld)
    playerPress("jump", "gamepad", "jump")
  jumpHeld = pressed
  if (requireHardwareQuiescence && active.size === 0 && !pressed) {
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
  let connectedCount = 0
  let standard: Gamepad | null = null
  let selected: Gamepad | null = null
  for (const pad of pads) {
    if (!pad?.connected) continue
    connectedCount++
    if (!selected || pad.index === activeGamepadIndex) selected = pad
    if (!standard && pad.mapping === PLAYER_GAMEPAD_STANDARD.mappingId)
      standard = pad
  }

  playerInputDeviceSyncGamepadConnectionCount(connectedCount)

  if (standard && PLAYER_GAMEPAD_POLL.preferStandardMapping) selected = standard
  playerGamepadInputPollSnapshot(
    selected ? playerGamepadSnapshotFromGamepad(selected) : null
  )
}

export function playerGamepadInputHandleDisconnect(
  disconnectedIndex: number
): void {
  if (activeGamepadIndex !== disconnectedIndex) {
    return
  }

  playerGamepadInputClear()
  playerGamepadInputRequireHardwareQuiescence()
}

export function playerGamepadInputClear(): void {
  jumpHeld = false
  lastConnectedPadInfo = null
  engagedDirections.clear()
  stickLatch.latched = null
  activeGamepadIndex = null
  lastPolledPadIndex = null
  requireHardwareQuiescence = true
  wasGameplayBlocked = false
  playerDirectionalInputClear("gamepad")
}
