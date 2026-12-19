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
import {
  playerIsGameplayInputBlockedFromDocument,
  playerSubscribeInputGate,
} from "@modules/player/utils/player-is-gameplay-input-blocked"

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
let requireHardwareQuiescence = false
let lastConnectedPadInfo: Readonly<{
  id: string
  index: number
  mapping: string
}> | null = null

playerSubscribeInputGate((blocked) => {
  if (blocked) playerGamepadInputRequireHardwareQuiescence()
})

export function playerGamepadInputResetState(): void {
  playerDirectionalInputClear("gamepad")
  jumpHeld = false
  engagedDirections.clear()
  stickLatch.latched = null
  activeGamepadIndex = null
  requireHardwareQuiescence = false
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

const ordered: PlayerInputDirection[] = ["up", "down", "left", "right"]

function playerGamepadInputApplyActiveDirections(
  activeDirections: ReadonlySet<PlayerInputDirection>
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
      playerPress(direction, "gamepad", direction)
    }
  }
}

function syncActivePad(snapshot: PlayerGamepadSnapshot) {
  if (
    lastConnectedPadInfo?.index !== snapshot.index ||
    lastConnectedPadInfo.id !== snapshot.id ||
    lastConnectedPadInfo.mapping !== snapshot.mapping
  ) {
    if (lastConnectedPadInfo) playerGamepadInputRequireHardwareQuiescence()
    activeGamepadIndex = snapshot.index
    lastConnectedPadInfo = {
      id: snapshot.id,
      index: snapshot.index,
      mapping: snapshot.mapping,
    }
  }

  const gamepadPrefs = playerInputPreferencesPeekGamepad()
  if (gamepadPrefs !== padPreferences) {
    if (jumpHeld && gamepadPrefs.jumpButton !== padPreferences.jumpButton)
      playerGamepadInputRequireHardwareQuiescence()
    padPreferences = gamepadPrefs
    padOptions = {
      ...gamepadPrefs,
      stickThresholds: playerGamepadStickThresholdsFromDeadZone(
        gamepadPrefs.deadZone
      ),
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
  if (playerIsGameplayInputBlockedFromDocument()) {
    if (!requireHardwareQuiescence)
      playerGamepadInputRequireHardwareQuiescence()
    return
  }

  syncActivePad(snapshot)
  const active = playerGamepadCollectActiveDirections(
    snapshot,
    stickLatch,
    padOptions,
    activeDirectionsScratch
  )
  const button = snapshot.buttons[padPreferences.jumpButton]
  const pressed = Boolean(button?.pressed || (button?.value ?? 0) > 0.5)
  if (requireHardwareQuiescence) {
    if (active.size === 0 && !pressed) requireHardwareQuiescence = false
    return
  }
  playerGamepadInputApplyActiveDirections(active)
  if (pressed === jumpHeld) return
  jumpHeld = pressed
  if (pressed) playerPress("jump", "gamepad", "jump")
  else playerRelease("gamepad", "jump")
}

function playerGamepadInputShouldIgnoreBackgroundPoll(): boolean {
  if (typeof document === "undefined") {
    return false
  }

  return document.visibilityState === "hidden" || !document.hasFocus()
}

export function playerGamepadInputPoll(
  readGamepads: () => readonly (Gamepad | null)[]
): void {
  if (playerGamepadInputShouldIgnoreBackgroundPoll()) {
    if (!requireHardwareQuiescence)
      playerGamepadInputRequireHardwareQuiescence()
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
}

export function playerGamepadInputClear(): void {
  lastConnectedPadInfo = null
  activeGamepadIndex = null
  playerGamepadInputRequireHardwareQuiescence()
}
