import type {
  PlayerInputDeviceAvailability,
  PlayerInputDeviceKind,
  PlayerInputDeviceSnapshot,
} from "@modules/player/utils/player-input-device.types"

const DEFAULT_AVAILABILITY: PlayerInputDeviceAvailability = {
  gamepad: false,
  gamepadConnectedCount: 0,
  keyboard: true,
  touch: false,
  touchCapable: false,
}

let activeDevice: PlayerInputDeviceKind | null = null
let availability: PlayerInputDeviceAvailability = { ...DEFAULT_AVAILABILITY }

const listeners = new Set<() => void>()

let cachedSnapshot: PlayerInputDeviceSnapshot = {
  active: activeDevice,
  availability: { ...availability },
}

export const playerInputDeviceServerSnapshot: PlayerInputDeviceSnapshot = {
  active: null,
  availability: { ...DEFAULT_AVAILABILITY },
}

function publishSnapshot(): void {
  cachedSnapshot = {
    active: activeDevice,
    availability: { ...availability },
  }
}

function emitChange(): void {
  publishSnapshot()
  for (const listener of listeners) {
    listener()
  }
}

export function playerInputDeviceReset(
  seedAvailability?: Partial<PlayerInputDeviceAvailability>
): void {
  activeDevice = null
  availability = { ...DEFAULT_AVAILABILITY, ...seedAvailability }
  publishSnapshot()
}

export function playerInputDeviceSubscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function playerInputDevicePeekActive(): PlayerInputDeviceKind | null {
  return activeDevice
}

export function playerInputDevicePeekAvailability(): PlayerInputDeviceAvailability {
  return { ...availability }
}

export function playerInputDeviceGetSnapshot(): PlayerInputDeviceSnapshot {
  return cachedSnapshot
}

export function playerInputDeviceNoteGameplayInput(
  kind: PlayerInputDeviceKind
): void {
  let changed = false

  if (activeDevice !== kind) {
    activeDevice = kind
    changed = true
  }

  if (kind === "touch") {
    if (!availability.touch) {
      availability = { ...availability, touch: true }
      changed = true
    }
  }

  if (kind === "keyboard" && !availability.keyboard) {
    availability = { ...availability, keyboard: true }
    changed = true
  }

  if (kind === "gamepad" && !availability.gamepad) {
    availability = { ...availability, gamepad: true }
    changed = true
  }

  if (changed) {
    emitChange()
  }
}

export function playerInputDeviceSyncTouchCapability(
  touchCapable: boolean
): void {
  if (availability.touchCapable === touchCapable) {
    return
  }

  availability = { ...availability, touchCapable }
  emitChange()
}

export function playerInputDeviceSyncGamepadConnectionCount(
  gamepadConnectedCount: number
): void {
  const gamepad = gamepadConnectedCount > 0
  if (
    availability.gamepadConnectedCount === gamepadConnectedCount &&
    availability.gamepad === gamepad
  ) {
    return
  }

  availability = {
    ...availability,
    gamepad,
    gamepadConnectedCount,
  }
  emitChange()
}
