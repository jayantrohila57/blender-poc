import { PLAYER_KEYBOARD_DEFAULT_BINDINGS } from "@modules/player/player-input-preferences.constants"
import {
  playerKeyboardBindingsDefault,
  playerKeyboardBindingsDirectionForCode,
  playerKeyboardBindingsFindConflicts,
  playerKeyboardBindingsIsReservedKeyCode,
  playerKeyboardBindingsNormalize,
  playerKeyboardBindingsValidate,
} from "@modules/player/utils/player-keyboard-bindings"
import { describe, expect, it } from "vitest"

describe("playerKeyboardBindings", () => {
  it("exposes default bindings", () => {
    expect(playerKeyboardBindingsDefault().up.primary).toBe("KeyW")
  })

  it("detects reserved keys and conflicts", () => {
    expect(playerKeyboardBindingsIsReservedKeyCode("Escape")).toBe(true)
    const invalid = {
      ...PLAYER_KEYBOARD_DEFAULT_BINDINGS,
      down: { primary: "KeyW", secondary: null },
      up: { primary: "KeyW", secondary: null },
    }
    expect(playerKeyboardBindingsFindConflicts(invalid)).toHaveLength(1)
    expect(
      playerKeyboardBindingsValidate(invalid).some((issue) => issue.kind === "conflict")
    ).toBe(true)
  })

  it("normalizes empty slots and resolves direction for code", () => {
    const normalized = playerKeyboardBindingsNormalize({
      ...PLAYER_KEYBOARD_DEFAULT_BINDINGS,
      left: { primary: " ", secondary: "" },
    })
    expect(normalized.left.primary).toBeNull()
    expect(
      playerKeyboardBindingsDirectionForCode("KeyA", PLAYER_KEYBOARD_DEFAULT_BINDINGS)
    ).toBe("left")
  })

  it("flags duplicate primary/secondary on one direction", () => {
    const issues = playerKeyboardBindingsValidate({
      ...PLAYER_KEYBOARD_DEFAULT_BINDINGS,
      right: { primary: "KeyD", secondary: "KeyD" },
    })
    expect(issues.some((issue) => issue.kind === "duplicate-slot")).toBe(true)
  })
})