import {
  playerDirectionalInputClear,
  playerDirectionalInputHasPending,
  playerDirectionalInputSubmit,
} from "@modules/player/utils/player-directional-input"
import {
  playerInputKeyCaptureBegin,
  playerInputKeyCaptureEnd,
} from "@modules/player/utils/player-input-key-capture"
import {
  playerInputPreferencesReplaceKeyboard,
} from "@modules/player/utils/player-input-preferences"
import { PLAYER_KEYBOARD_DEFAULT_BINDINGS } from "@modules/player/player-input-preferences.constants"
import {
  playerKeyboardInputClear,
  playerKeyboardInputHandleKeyDown,
  playerKeyboardInputHandleKeyUp,
} from "@modules/player/utils/player-keyboard-input"
import { beforeEach, describe, expect, it, vi } from "vitest"

// @vitest-environment happy-dom

function keyEvent(
  type: "keydown" | "keyup",
  code: string,
  extra: Partial<KeyboardEvent> = {}
): KeyboardEvent {
  return new KeyboardEvent(type, {
    code,
    bubbles: true,
    cancelable: true,
    ...extra,
  })
}

describe("playerKeyboardInput", () => {
  beforeEach(() => {
    playerDirectionalInputClear()
    playerInputPreferencesReplaceKeyboard(PLAYER_KEYBOARD_DEFAULT_BINDINGS)
    playerInputKeyCaptureEnd()
  })

  it("submits WASD directions and prevents default", () => {
    const event = keyEvent("keydown", "KeyW")
    const prevent = vi.spyOn(event, "preventDefault")
    playerKeyboardInputHandleKeyDown(event)
    expect(prevent).toHaveBeenCalled()
    expect(playerDirectionalInputHasPending()).toBe(true)
  })

  it("ignores repeat and unknown keys", () => {
    playerKeyboardInputHandleKeyDown(keyEvent("keydown", "KeyW", { repeat: true }))
    expect(playerDirectionalInputHasPending()).toBe(false)

    playerKeyboardInputHandleKeyDown(keyEvent("keydown", "Space"))
    expect(playerDirectionalInputHasPending()).toBe(false)
  })

  it("blocks when target is a text input", () => {
    const input = document.createElement("input")
    const event = keyEvent("keydown", "KeyW")
    Object.defineProperty(event, "target", { value: input })
    playerKeyboardInputHandleKeyDown(event)
    expect(playerDirectionalInputHasPending()).toBe(false)
  })

  it("drops buffered rolls when a mapped key is pressed while blocked", () => {
    playerDirectionalInputSubmit("left")
    const input = document.createElement("input")
    const event = keyEvent("keydown", "KeyW")
    Object.defineProperty(event, "target", { value: input })
    playerKeyboardInputHandleKeyDown(event)
    expect(playerDirectionalInputHasPending()).toBe(false)
  })

  it("ignores defaultPrevented keydown without clearing an existing buffer", () => {
    playerDirectionalInputSubmit("left")
    const event = keyEvent("keydown", "KeyW")
    event.preventDefault()
    playerKeyboardInputHandleKeyDown(event)
    expect(playerDirectionalInputHasPending()).toBe(true)
  })

  it("clears shared directional slot", () => {
    playerDirectionalInputSubmit("left")
    playerKeyboardInputClear()
    expect(playerDirectionalInputHasPending()).toBe(false)
  })

  it("prevents default on keyup for mapped directions", () => {
    const event = keyEvent("keyup", "ArrowLeft")
    const prevent = vi.spyOn(event, "preventDefault")
    playerKeyboardInputHandleKeyUp(event)
    expect(prevent).toHaveBeenCalled()
  })

  it("ignores keydown while key capture is active", () => {
    playerInputKeyCaptureBegin()
    playerKeyboardInputHandleKeyDown(keyEvent("keydown", "KeyW"))
    expect(playerDirectionalInputHasPending()).toBe(false)
  })

  it("ignores keyup inside dialogs and unmapped keys", () => {
    const dialog = document.createElement("div")
    dialog.setAttribute("role", "dialog")
    document.body.append(dialog)
    const blocked = keyEvent("keyup", "KeyW")
    Object.defineProperty(blocked, "target", { value: dialog })
    playerKeyboardInputHandleKeyUp(blocked)

    const unmapped = keyEvent("keyup", "Space")
    playerKeyboardInputHandleKeyUp(unmapped)
    dialog.remove()
  })

})