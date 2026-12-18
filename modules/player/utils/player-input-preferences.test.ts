import {
  PLAYER_INPUT_PREFERENCES_DEFAULT,
  PLAYER_INPUT_PREFERENCES_STORAGE_KEY,
} from "@modules/player/player-input-preferences.constants"
import {
  playerInputPreferencesGetSnapshot,
  playerInputPreferencesLoadFromStorage,
  playerInputPreferencesPeekGamepad,
  playerInputPreferencesPeekKeyboard,
  playerInputPreferencesPeekLastResetScope,
  playerInputPreferencesPeekTouchPad,
  playerInputPreferencesReplaceGamepad,
  playerInputPreferencesReplaceKeyboard,
  playerInputPreferencesReplaceTouchPad,
  playerInputPreferencesResetAll,
  playerInputPreferencesResetSection,
  playerInputPreferencesResetStateForTests,
  playerInputPreferencesSubscribe,
} from "@modules/player/utils/player-input-preferences"
import { beforeEach, describe, expect, it, vi } from "vitest"

// @vitest-environment happy-dom

function createStorageMock() {
  const store = new Map<string, string>()

  return {
    clear: () => {
      store.clear()
    },
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value)
    },
  }
}

describe("playerInputPreferences", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createStorageMock())
    playerInputPreferencesResetStateForTests()
    window.localStorage.clear()
  })

  it("rejects invalid keyboard bindings on replace", () => {
    const ok = playerInputPreferencesReplaceKeyboard({
      ...PLAYER_INPUT_PREFERENCES_DEFAULT.keyboard,
      up: { primary: "Escape", secondary: null },
    })
    expect(ok).toBe(false)
  })

  it("persists valid preferences to localStorage", () => {
    playerInputPreferencesReplaceTouchPad({
      ...PLAYER_INPUT_PREFERENCES_DEFAULT.touchPad,
      visibility: "always",
    })
    const raw = window.localStorage.getItem(PLAYER_INPUT_PREFERENCES_STORAGE_KEY)
    expect(raw).toContain('"visibility":"always"')
  })

  it("no-ops when storage is empty or not an object", () => {
    playerInputPreferencesLoadFromStorage()
    window.localStorage.setItem(PLAYER_INPUT_PREFERENCES_STORAGE_KEY, "42")
    playerInputPreferencesLoadFromStorage()
    expect(playerInputPreferencesGetSnapshot().version).toBe(1)
  })

  it("loads sanitized preferences from storage", () => {
    window.localStorage.setItem(
      PLAYER_INPUT_PREFERENCES_STORAGE_KEY,
      JSON.stringify(PLAYER_INPUT_PREFERENCES_DEFAULT)
    )
    playerInputPreferencesLoadFromStorage()
    expect(playerInputPreferencesGetSnapshot().touchPad.visibility).toBe("auto")
  })

  it("ignores payloads missing sections or failing validation", () => {
    window.localStorage.setItem(
      PLAYER_INPUT_PREFERENCES_STORAGE_KEY,
      JSON.stringify({ version: 1, keyboard: null })
    )
    playerInputPreferencesLoadFromStorage()
    expect(playerInputPreferencesGetSnapshot().version).toBe(1)

    window.localStorage.setItem(
      PLAYER_INPUT_PREFERENCES_STORAGE_KEY,
      JSON.stringify({
        ...PLAYER_INPUT_PREFERENCES_DEFAULT,
        touchPad: { position: "left", size: "xl", visibility: "auto" },
      })
    )
    playerInputPreferencesLoadFromStorage()
    expect(playerInputPreferencesGetSnapshot().touchPad.size).toBe("medium")
  })

  it("ignores corrupt or version-mismatched storage", () => {
    window.localStorage.setItem(
      PLAYER_INPUT_PREFERENCES_STORAGE_KEY,
      JSON.stringify({
        ...PLAYER_INPUT_PREFERENCES_DEFAULT,
        keyboard: {
          ...PLAYER_INPUT_PREFERENCES_DEFAULT.keyboard,
          up: { primary: "Escape", secondary: null },
        },
      })
    )
    playerInputPreferencesLoadFromStorage()
    expect(playerInputPreferencesGetSnapshot().keyboard.up.primary).toBe("KeyW")

    window.localStorage.setItem(PLAYER_INPUT_PREFERENCES_STORAGE_KEY, "null")
    playerInputPreferencesLoadFromStorage()

    window.localStorage.setItem(PLAYER_INPUT_PREFERENCES_STORAGE_KEY, "{]")
    playerInputPreferencesLoadFromStorage()
    expect(playerInputPreferencesGetSnapshot().version).toBe(1)

    window.localStorage.setItem(
      PLAYER_INPUT_PREFERENCES_STORAGE_KEY,
      JSON.stringify({ ...PLAYER_INPUT_PREFERENCES_DEFAULT, version: 99 })
    )
    playerInputPreferencesLoadFromStorage()
    expect(playerInputPreferencesGetSnapshot().version).toBe(1)
  })

  it("resets individual sections and all controls with notifications", () => {
    playerInputPreferencesReplaceKeyboard({
      ...PLAYER_INPUT_PREFERENCES_DEFAULT.keyboard,
      up: { primary: "KeyQ", secondary: null },
    })
    playerInputPreferencesResetSection("keyboard")
    expect(playerInputPreferencesGetSnapshot().keyboard.up.primary).toBe("KeyW")

    playerInputPreferencesReplaceGamepad({
      ...PLAYER_INPUT_PREFERENCES_DEFAULT.gamepad,
      deadZone: 0.6,
    })
    playerInputPreferencesResetSection("gamepad")
    expect(playerInputPreferencesGetSnapshot().gamepad.deadZone).toBe(0.45)

    playerInputPreferencesReplaceTouchPad({
      ...PLAYER_INPUT_PREFERENCES_DEFAULT.touchPad,
      visibility: "hidden",
    })
    playerInputPreferencesResetSection("touchPad")
    expect(playerInputPreferencesPeekLastResetScope()).toBe("touchPad")
    expect(playerInputPreferencesGetSnapshot().touchPad.visibility).toBe("auto")

    playerInputPreferencesResetAll()
    expect(playerInputPreferencesPeekLastResetScope()).toBe("all")
  })

  it("rejects invalid touch pad values", () => {
    const ok = playerInputPreferencesReplaceTouchPad({
      position: "up" as "left",
      size: "medium",
      visibility: "auto",
    })
    expect(ok).toBe(false)
  })

  it("ignores localStorage write failures", () => {
    vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new Error("quota")
    })
    playerInputPreferencesReplaceTouchPad({
      ...PLAYER_INPUT_PREFERENCES_DEFAULT.touchPad,
      position: "left",
    })
    expect(playerInputPreferencesGetSnapshot().touchPad.position).toBe("left")
  })

  it("returns stable snapshot references until preferences commit", () => {
    const before = playerInputPreferencesGetSnapshot()
    expect(playerInputPreferencesGetSnapshot()).toBe(before)
    playerInputPreferencesReplaceTouchPad({
      ...PLAYER_INPUT_PREFERENCES_DEFAULT.touchPad,
      visibility: "hidden",
    })
    const after = playerInputPreferencesGetSnapshot()
    expect(after.touchPad.visibility).toBe("hidden")
    expect(after).not.toBe(before)
  })

  it("notifies subscribers on change", () => {
    const listener = vi.fn()
    const unsubscribe = playerInputPreferencesSubscribe(listener)
    playerInputPreferencesReplaceGamepad({
      ...PLAYER_INPUT_PREFERENCES_DEFAULT.gamepad,
      deadZone: 0.5,
    })
    expect(listener).toHaveBeenCalled()
    unsubscribe()
  })

  it("rejects gamepad preferences with no directional sources", () => {
    const ok = playerInputPreferencesReplaceGamepad({
      deadZone: 0.45,
      useDpad: false,
      useLeftStick: false,
    })
    expect(ok).toBe(false)
  })

  it("exposes peek helpers for adapters", () => {
    expect(playerInputPreferencesPeekKeyboard().up.primary).toBe("KeyW")
    expect(playerInputPreferencesPeekGamepad().useDpad).toBe(true)
    expect(playerInputPreferencesPeekTouchPad().visibility).toBe("auto")
  })
})