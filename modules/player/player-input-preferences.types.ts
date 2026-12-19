import type { PlayerAction } from "@modules/player/utils/player-directional-input"

export type PlayerTouchPadVisibilityMode = "auto" | "always" | "hidden"

export type PlayerTouchPadSize = "small" | "medium" | "large"

export type PlayerTouchPadPosition = "left" | "right"

export type PlayerKeyboardDirectionBindings = Readonly<{
  primary: string | null
  secondary: string | null
}>

export type PlayerKeyboardBindings = Readonly<
  Record<PlayerAction, PlayerKeyboardDirectionBindings>
>

export type PlayerTouchPadPreferences = Readonly<{
  position: PlayerTouchPadPosition
  size: PlayerTouchPadSize
  visibility: PlayerTouchPadVisibilityMode
}>

export type PlayerGamepadPreferences = Readonly<{
  jumpButton: number
  deadZone: number
  useDpad: boolean
  useLeftStick: boolean
}>

export type PlayerInputPreferences = Readonly<{
  gamepad: PlayerGamepadPreferences
  keyboard: PlayerKeyboardBindings
  touchPad: PlayerTouchPadPreferences
  version: number
}>

export type PlayerInputPreferencesSection = "keyboard" | "touchPad" | "gamepad"
