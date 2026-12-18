import {
  playerDirectionalInputClear,
  playerDirectionalInputPeekPending,
  playerDirectionalInputPeekPendingSource,
  playerDirectionalInputSubmit,
} from "@modules/player/utils/player-directional-input"
import {
  playerTouchInputActivePointerCount,
  playerTouchInputClear,
  playerTouchInputE2ePress,
  playerTouchInputHandlePointerCancel,
  playerTouchInputHandlePointerDown,
  playerTouchInputHandlePointerUp,
  playerTouchInputResetState,
} from "@modules/player/utils/player-touch-input"
import { beforeEach, describe, expect, it } from "vitest"

// @vitest-environment happy-dom

describe("playerTouchInput", () => {
  beforeEach(() => {
    playerDirectionalInputClear()
    playerTouchInputResetState()
  })

  it("e2e press uses a dedicated pointer id", () => {
    playerTouchInputE2ePress("left")
    expect(playerDirectionalInputPeekPending()).toBe("left")
    expect(playerTouchInputActivePointerCount()).toBe(0)
  })

  it("submits once per pointer down without repeat while held", () => {
    playerTouchInputHandlePointerDown("up", 1)
    expect(playerDirectionalInputPeekPending()).toBe("up")
    expect(playerDirectionalInputPeekPendingSource()).toBe("touch")

    playerTouchInputHandlePointerDown("right", 1)
    expect(playerDirectionalInputPeekPending()).toBe("up")
    expect(playerTouchInputActivePointerCount()).toBe(1)
  })

  it("latest direction wins across pointers", () => {
    playerTouchInputHandlePointerDown("up", 1)
    playerTouchInputHandlePointerDown("right", 2)
    expect(playerDirectionalInputPeekPending()).toBe("right")
  })

  it("does not clear keyboard pending on touch cancel", () => {
    playerTouchInputHandlePointerDown("left", 3)
    playerDirectionalInputSubmit("down", "keyboard")
    playerTouchInputHandlePointerCancel(3)
    expect(playerDirectionalInputPeekPending()).toBe("down")
    expect(playerDirectionalInputPeekPendingSource()).toBe("keyboard")
  })

  it("clears touch pending when the submitting pointer is cancelled", () => {
    playerTouchInputHandlePointerDown("up", 4)
    playerTouchInputHandlePointerCancel(4)
    expect(playerDirectionalInputPeekPending()).toBeNull()
  })

  it("does not submit while gameplay overlay is active", () => {
    const popup = document.createElement("div")
    popup.setAttribute("data-slot", "dialog-popup")
    document.body.append(popup)
    playerTouchInputHandlePointerDown("up", 5)
    expect(playerDirectionalInputPeekPending()).toBeNull()
    popup.remove()
  })

  it("releases pointers on up without clearing buffered movement", () => {
    playerTouchInputHandlePointerDown("up", 6)
    playerTouchInputHandlePointerUp(6)
    expect(playerDirectionalInputPeekPending()).toBe("up")
    expect(playerTouchInputActivePointerCount()).toBe(0)
  })

  it("clears touch-owned pending on adapter clear", () => {
    playerTouchInputHandlePointerDown("left", 7)
    playerTouchInputClear()
    expect(playerDirectionalInputPeekPending()).toBeNull()
    expect(playerTouchInputActivePointerCount()).toBe(0)
  })

  it("leaves keyboard pending on adapter clear when touch did not submit", () => {
    playerDirectionalInputSubmit("right", "keyboard")
    playerTouchInputClear()
    expect(playerDirectionalInputPeekPending()).toBe("right")
  })
})