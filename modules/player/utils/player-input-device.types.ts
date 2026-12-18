import type { PlayerDirectionalInputSource } from "@modules/player/utils/player-directional-input"

export type PlayerInputDeviceKind = PlayerDirectionalInputSource

export type PlayerInputDeviceAvailability = Readonly<{
  gamepad: boolean
  gamepadConnectedCount: number
  keyboard: boolean
  touch: boolean
  touchCapable: boolean
}>

export type PlayerInputDeviceSnapshot = Readonly<{
  active: PlayerInputDeviceKind | null
  availability: PlayerInputDeviceAvailability
}>
