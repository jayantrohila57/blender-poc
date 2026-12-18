import {
  playerDirectionalInputClear,
  playerDirectionalInputHasPending,
  playerDirectionalInputSubmit,
} from "@modules/player/utils/player-directional-input"
import {
  playerKeyboardInputClear,
  playerKeyboardInputHandleKeyDown,
  playerKeyboardInputHandleKeyUp,
  playerKeyboardInputBufferedRollCount,
  playerKeyboardInputTryConsumeRoll,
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

  it("clears shared directional slot", () => {
    playerDirectionalInputSubmit("left")
    playerKeyboardInputClear()
    expect(playerDirectionalInputHasPending()).toBe(false)
  })

  it("delegates consume to directional input", () => {
    playerDirectionalInputSubmit("right")
    const consumed = playerKeyboardInputTryConsumeRoll(
      () => true,
      () => true
    )
    expect(consumed).toBe("right")
  })

  it("prevents default on keyup for mapped directions", () => {
    const event = keyEvent("keyup", "ArrowLeft")
    const prevent = vi.spyOn(event, "preventDefault")
    playerKeyboardInputHandleKeyUp(event)
    expect(prevent).toHaveBeenCalled()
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

  it("exposes deprecated buffer helpers", () => {
    expect(playerKeyboardInputBufferedRollCount()).toBe(0)
    playerDirectionalInputSubmit("up")
    expect(playerKeyboardInputBufferedRollCount()).toBe(1)
  })
})