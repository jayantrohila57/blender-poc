import {
  PLAYER_GAMEPAD_DEFAULT_PREFERENCES,
  PLAYER_GAMEPAD_JUMP_BUTTONS,
  PLAYER_INPUT_PREFERENCES_DEFAULT,
  PLAYER_INPUT_PREFERENCES_STORAGE_KEY,
  PLAYER_INPUT_PREFERENCES_VERSION,
  PLAYER_KEYBOARD_DEFAULT_BINDINGS,
  PLAYER_TOUCH_PAD_DEFAULT_PREFERENCES,
} from "@modules/player/player-input-preferences.constants"
import type {
  PlayerGamepadPreferences,
  PlayerInputPreferences,
  PlayerInputPreferencesSection,
  PlayerKeyboardBindings,
  PlayerTouchPadPreferences,
} from "@modules/player/player-input-preferences.types"
import { playerGamepadClampDeadZone } from "@modules/player/utils/player-gamepad-dead-zone"
import {
  playerKeyboardBindingsNormalize,
  playerKeyboardBindingsValidate,
} from "@modules/player/utils/player-keyboard-bindings"

let preferences: PlayerInputPreferences = clonePreferences(
  PLAYER_INPUT_PREFERENCES_DEFAULT
)
let lastResetScope: PlayerInputPreferencesSection | "all" | null = null

/** Stable reference for `useSyncExternalStore` between preference commits. */
let cachedSnapshot: PlayerInputPreferences = clonePreferences(preferences)

export const playerInputPreferencesServerSnapshot: PlayerInputPreferences =
  clonePreferences(PLAYER_INPUT_PREFERENCES_DEFAULT)

const listeners = new Set<() => void>()

function publishSnapshot(): void {
  cachedSnapshot = clonePreferences(preferences)
}

function clonePreferences(
  value: PlayerInputPreferences
): PlayerInputPreferences {
  return {
    gamepad: { ...value.gamepad },
    keyboard: {
      jump: { ...value.keyboard.jump },
      down: { ...value.keyboard.down },
      left: { ...value.keyboard.left },
      right: { ...value.keyboard.right },
      up: { ...value.keyboard.up },
    },
    touchPad: { ...value.touchPad },
    version: value.version,
  }
}

function emitChange(): void {
  publishSnapshot()
  for (const listener of listeners) {
    listener()
  }
}

export function playerInputPreferencesPeekLastResetScope():
  | PlayerInputPreferencesSection
  | "all"
  | null {
  return lastResetScope
}

export function playerInputPreferencesSubscribe(
  listener: () => void
): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function playerInputPreferencesGetSnapshot(): PlayerInputPreferences {
  return cachedSnapshot
}

export function playerInputPreferencesPeekKeyboard(): PlayerKeyboardBindings {
  return cachedSnapshot.keyboard
}

export function playerInputPreferencesPeekTouchPad(): PlayerTouchPadPreferences {
  return cachedSnapshot.touchPad
}

export function playerInputPreferencesPeekGamepad(): PlayerGamepadPreferences {
  return cachedSnapshot.gamepad
}

function touchPadIsValid(
  touchPad: PlayerTouchPadPreferences
): touchPad is PlayerTouchPadPreferences {
  return (
    (touchPad.visibility === "auto" ||
      touchPad.visibility === "always" ||
      touchPad.visibility === "hidden") &&
    (touchPad.size === "small" ||
      touchPad.size === "medium" ||
      touchPad.size === "large") &&
    (touchPad.position === "left" || touchPad.position === "right")
  )
}

function gamepadIsValid(
  gamepad: PlayerGamepadPreferences
): gamepad is PlayerGamepadPreferences {
  return (
    typeof gamepad.deadZone === "number" &&
    Number.isInteger(gamepad.jumpButton) &&
    PLAYER_GAMEPAD_JUMP_BUTTONS[gamepad.jumpButton] !== undefined &&
    typeof gamepad.useDpad === "boolean" &&
    typeof gamepad.useLeftStick === "boolean" &&
    (gamepad.useDpad || gamepad.useLeftStick)
  )
}

function keyboardIsValid(
  keyboard: PlayerKeyboardBindings
): keyboard is PlayerKeyboardBindings {
  const normalized = playerKeyboardBindingsNormalize(keyboard)
  return playerKeyboardBindingsValidate(normalized).length === 0
}

function sanitizeIncoming(partial: unknown): PlayerInputPreferences | null {
  if (!partial || typeof partial !== "object") {
    return null
  }

  const record = partial as Record<string, unknown>
  if (record.version !== PLAYER_INPUT_PREFERENCES_VERSION) {
    return null
  }

  const keyboard = record.keyboard as PlayerKeyboardBindings | undefined
  const touchPad = record.touchPad as PlayerTouchPadPreferences | undefined
  const gamepad = {
    jumpButton: PLAYER_GAMEPAD_DEFAULT_PREFERENCES.jumpButton,
    ...(record.gamepad as Partial<PlayerGamepadPreferences>),
  } as PlayerGamepadPreferences

  if (!keyboard || !touchPad || !gamepad) {
    return null
  }

  if (
    !keyboardIsValid(keyboard) ||
    !touchPadIsValid(touchPad) ||
    !gamepadIsValid(gamepad)
  ) {
    return null
  }

  return {
    gamepad: {
      jumpButton: gamepad.jumpButton,
      deadZone: playerGamepadClampDeadZone(gamepad.deadZone),
      useDpad: gamepad.useDpad,
      useLeftStick: gamepad.useLeftStick,
    },
    keyboard: playerKeyboardBindingsNormalize(keyboard),
    touchPad,
    version: PLAYER_INPUT_PREFERENCES_VERSION,
  }
}

function persistPreferences(): void {
  if (typeof window === "undefined") {
    return
  }

  try {
    window.localStorage.setItem(
      PLAYER_INPUT_PREFERENCES_STORAGE_KEY,
      JSON.stringify(preferences)
    )
  } catch {
    // Private mode / quota — keep in-memory preferences only.
  }
}

export function playerInputPreferencesLoadFromStorage(): void {
  if (typeof window === "undefined") {
    return
  }

  try {
    const raw = window.localStorage.getItem(
      PLAYER_INPUT_PREFERENCES_STORAGE_KEY
    )
    if (!raw) {
      return
    }

    const parsed: unknown = JSON.parse(raw)
    const validated = sanitizeIncoming(parsed)
    if (validated) {
      preferences = clonePreferences(validated)
      emitChange()
    }
  } catch {
    // Ignore corrupt storage.
  }
}

function commitPreferences(next: PlayerInputPreferences): void {
  preferences = clonePreferences(next)
  persistPreferences()
  emitChange()
}

export function playerInputPreferencesReplaceKeyboard(
  keyboard: PlayerKeyboardBindings
): boolean {
  const normalized = playerKeyboardBindingsNormalize(keyboard)
  if (!keyboardIsValid(normalized)) {
    return false
  }

  commitPreferences({
    ...preferences,
    keyboard: normalized,
  })
  return true
}

export function playerInputPreferencesReplaceTouchPad(
  touchPad: PlayerTouchPadPreferences
): boolean {
  if (!touchPadIsValid(touchPad)) {
    return false
  }

  commitPreferences({
    ...preferences,
    touchPad,
  })
  return true
}

export function playerInputPreferencesReplaceGamepad(
  gamepad: PlayerGamepadPreferences
): boolean {
  if (!gamepadIsValid(gamepad)) {
    return false
  }

  commitPreferences({
    ...preferences,
    gamepad: {
      ...gamepad,
      deadZone: playerGamepadClampDeadZone(gamepad.deadZone),
    },
  })
  return true
}

export function playerInputPreferencesResetSection(
  section: PlayerInputPreferencesSection
): void {
  switch (section) {
    case "keyboard":
      preferences = {
        ...preferences,
        keyboard: playerKeyboardBindingsNormalize(
          PLAYER_KEYBOARD_DEFAULT_BINDINGS
        ),
      }
      break
    case "touchPad":
      preferences = {
        ...preferences,
        touchPad: { ...PLAYER_TOUCH_PAD_DEFAULT_PREFERENCES },
      }
      break
    case "gamepad":
      preferences = {
        ...preferences,
        gamepad: { ...PLAYER_GAMEPAD_DEFAULT_PREFERENCES },
      }
      break
  }

  preferences = clonePreferences(preferences)
  lastResetScope = section
  persistPreferences()
  emitChange()
}

export function playerInputPreferencesResetAll(): void {
  preferences = clonePreferences(PLAYER_INPUT_PREFERENCES_DEFAULT)
  lastResetScope = "all"
  persistPreferences()
  emitChange()
}
