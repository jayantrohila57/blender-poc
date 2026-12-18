import {
  playerInputDevicePeekActive,
  playerInputDeviceReset,
} from "@modules/player/utils/player-input-device"
import {
  playerCreateDirectionalInputPending,
  playerDirectionalInputClear,
  playerDirectionalInputHasPending,
  playerDirectionalInputPeekPending,
  playerDirectionalInputSubmit,
  playerDirectionalInputTryConsumeWhenReady,
} from "@modules/player/utils/player-directional-input"
import { describe, expect, it } from "vitest"

// @vitest-environment happy-dom

describe("playerDirectionalInput latest-wins pending", () => {
  it("replaces pending direction on each submit", () => {
    const pending = playerCreateDirectionalInputPending()
    pending.submit("up")
    pending.submit("right")
    pending.submit("down")

    expect(pending.peekPending()).toBe("down")
    expect(
      pending.tryConsumeWhenReady(
        () => true,
        () => true
      )
    ).toBe("down")
    expect(pending.hasPending()).toBe(false)
  })

  it("does not consume while not ready (settling / rolling)", () => {
    playerDirectionalInputClear()
    playerDirectionalInputSubmit("left")

    expect(
      playerDirectionalInputTryConsumeWhenReady(
        () => false,
        () => true
      )
    ).toBeNull()
    expect(playerDirectionalInputPeekPending()).toBe("left")
  })

  it("clears invalid boundary directions on consume attempt", () => {
    playerDirectionalInputClear()
    playerDirectionalInputSubmit("up")

    expect(
      playerDirectionalInputTryConsumeWhenReady(
        () => true,
        () => false
      )
    ).toBeNull()
    expect(playerDirectionalInputPeekPending()).toBeNull()
  })

  it("clears on focus-loss helper", () => {
    playerDirectionalInputSubmit("right")
    playerDirectionalInputClear()
    expect(playerDirectionalInputPeekPending()).toBeNull()
  })

  it("treats equivalent mappings as one direction (no duplicate slots)", () => {
    const pending = playerCreateDirectionalInputPending()
    pending.submit("up")
    pending.submit("up")
    expect(pending.peekPending()).toBe("up")
    expect(pending.hasPending()).toBe(true)
  })

  it("applies only the latest intent after rapid taps", () => {
    playerDirectionalInputClear()
    playerDirectionalInputSubmit("up")
    playerDirectionalInputSubmit("up")
    playerDirectionalInputSubmit("right")

    expect(
      playerDirectionalInputTryConsumeWhenReady(
        () => true,
        () => true
      )
    ).toBe("right")
  })

  it("does not submit while gameplay overlay is active", () => {
    playerDirectionalInputClear()
    const popup = document.createElement("div")
    popup.setAttribute("data-slot", "dialog-popup")
    document.body.append(popup)
    playerDirectionalInputSubmit("left")
    expect(playerDirectionalInputPeekPending()).toBeNull()
    popup.remove()
  })

  it("cancels pending rolls while gameplay is blocked at consume time", () => {
    playerDirectionalInputClear()
    playerDirectionalInputSubmit("up")
    const popup = document.createElement("div")
    popup.setAttribute("data-slot", "dialog-popup")
    document.body.append(popup)

    expect(
      playerDirectionalInputTryConsumeWhenReady(
        () => true,
        () => true
      )
    ).toBeNull()
    expect(playerDirectionalInputHasPending()).toBe(false)
    popup.remove()
  })

  it("reports pending state via hasPending", () => {
    playerDirectionalInputClear()
    expect(playerDirectionalInputHasPending()).toBe(false)
    playerDirectionalInputSubmit("left")
    expect(playerDirectionalInputHasPending()).toBe(true)
  })

  it("notes active input device when submit includes a source", () => {
    playerDirectionalInputClear()
    playerInputDeviceReset()
    playerDirectionalInputSubmit("up", "gamepad")
    expect(playerInputDevicePeekActive()).toBe("gamepad")
    playerDirectionalInputSubmit("left", "keyboard")
    expect(playerInputDevicePeekActive()).toBe("keyboard")
  })

  it("clears by source without dropping other adapters pending intent", () => {
    playerDirectionalInputClear()
    playerDirectionalInputSubmit("up", "touch")
    playerDirectionalInputSubmit("right", "keyboard")
    playerDirectionalInputClear("touch")
    expect(playerDirectionalInputPeekPending()).toBe("right")
    playerDirectionalInputSubmit("down", "gamepad")
    playerDirectionalInputClear("keyboard")
    expect(playerDirectionalInputPeekPending()).toBe("down")
    playerDirectionalInputClear("gamepad")
    expect(playerDirectionalInputPeekPending()).toBeNull()
  })

  it("tracks pending source on factory instances", () => {
    const pending = playerCreateDirectionalInputPending()
    pending.submit("down", "touch")
    expect(pending.peekPendingSource()).toBe("touch")
    pending.clear("keyboard")
    expect(pending.peekPending()).toBe("down")
    pending.clear("touch")
    expect(pending.peekPending()).toBeNull()
  })
})
