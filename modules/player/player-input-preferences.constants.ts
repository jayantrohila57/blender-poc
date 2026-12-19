import type {
  PlayerGamepadPreferences,
  PlayerInputPreferences,
  PlayerKeyboardBindings,
  PlayerTouchPadPreferences,
} from "@modules/player/player-input-preferences.types"

export const PLAYER_INPUT_PREFERENCES_VERSION = 1 as const

export const PLAYER_INPUT_PREFERENCES_STORAGE_KEY =
  "cube-player-input-preferences-v1" as const

/** Keys that must not be assigned to movement (browser / shell). */
export const PLAYER_KEYBOARD_RESERVED_KEY_CODES = [
  "Escape",
  "Tab",
  "F1",
  "F2",
  "F3",
  "F4",
  "F5",
  "F6",
  "F7",
  "F8",
  "F9",
  "F10",
  "F11",
  "F12",
] as const

export const PLAYER_KEYBOARD_DEFAULT_BINDINGS: PlayerKeyboardBindings = {
  jump: { primary: "Space", secondary: null },
  down: { primary: "KeyS", secondary: "ArrowDown" },
  left: { primary: "KeyA", secondary: "ArrowLeft" },
  right: { primary: "KeyD", secondary: "ArrowRight" },
  up: { primary: "KeyW", secondary: "ArrowUp" },
} as const

export const PLAYER_TOUCH_PAD_DEFAULT_PREFERENCES: PlayerTouchPadPreferences = {
  position: "right",
  size: "medium",
  visibility: "auto",
} as const

export const PLAYER_GAMEPAD_DEFAULT_PREFERENCES: PlayerGamepadPreferences = {
  jumpButton: 0,
  deadZone: 0.45,
  useDpad: true,
  useLeftStick: true,
} as const

export const PLAYER_GAMEPAD_JUMP_BUTTONS = [
  "South / A",
  "East / B",
  "West / X",
  "North / Y",
] as const

export const PLAYER_INPUT_PREFERENCES_DEFAULT: PlayerInputPreferences = {
  gamepad: PLAYER_GAMEPAD_DEFAULT_PREFERENCES,
  keyboard: PLAYER_KEYBOARD_DEFAULT_BINDINGS,
  touchPad: PLAYER_TOUCH_PAD_DEFAULT_PREFERENCES,
  version: PLAYER_INPUT_PREFERENCES_VERSION,
} as const

export const PLAYER_GAMEPAD_DEAD_ZONE = {
  max: 0.75,
  min: 0.2,
} as const
