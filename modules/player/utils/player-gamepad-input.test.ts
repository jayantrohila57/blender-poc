import {
  playerDirectionalInputClear,
  playerDirectionalInputPeekPending,
  playerDirectionalInputPeekPendingSource,
  playerDirectionalInputSubmit,
  playerDirectionalInputTryConsumeWhenReady,
} from "@modules/player/utils/player-directional-input"
import {
  playerGamepadInputActiveGamepadIndex,
  playerGamepadInputApplyActiveDirections,
  playerGamepadInputClear,
  playerGamepadInputHandleDisconnect,
  playerGamepadInputIsDirectionEngaged,
  playerGamepadInputPeekConnectedPadInfo,
  playerGamepadInputPoll,
  playerGamepadInputPollSnapshot,
  playerGamepadInputRequireHardwareQuiescence,
  playerGamepadInputRequiresHardwareQuiescence,
  playerGamepadInputResetState,
} from "@modules/player/utils/player-gamepad-input"
import type { PlayerGamepadSnapshot } from "@modules/player/utils/player-gamepad-snapshot"
import { beforeEach, describe, expect, it, vi } from "vitest"

// @vitest-environment happy-dom

function emptyButtons(length = 16) {
  return Array.from({ length }, () => ({ pressed: false, value: 0 }))
}

function upSnapshot(pressed: boolean): PlayerGamepadSnapshot {
  const buttons = emptyButtons()
  buttons[12] = { pressed, value: pressed ? 1 : 0 }
  return {
    axes: [0, 0],
    buttons,
    connected: true,
    id: "test",
    index: 0,
    mapping: "standard",
  }
}

describe("playerGamepadInput", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    playerDirectionalInputClear()
    playerGamepadInputResetState()
    window.__PLAYER_GAMEPAD_TEST_SNAPSHOT__ = null
  })

  it("submits on first d-pad activation only", () => {
    expect(playerGamepadInputActiveGamepadIndex()).toBeNull()
    playerGamepadInputPollSnapshot(upSnapshot(true))
    expect(playerGamepadInputActiveGamepadIndex()).toBe(0)
    expect(playerDirectionalInputPeekPending()).toBe("up")
    expect(playerGamepadInputIsDirectionEngaged("up")).toBe(true)

    playerGamepadInputPollSnapshot(upSnapshot(true))
    expect(playerDirectionalInputPeekPending()).toBe("up")
  })

  it("clears gamepad pending without discarding keyboard intent", () => {
    playerGamepadInputPollSnapshot(upSnapshot(true))
    playerDirectionalInputSubmit("left", "keyboard")
    playerGamepadInputClear()
    expect(playerDirectionalInputPeekPending()).toBe("left")
    expect(playerDirectionalInputPeekPendingSource()).toBe("keyboard")
  })

  it("clears engaged directions when gameplay is blocked", () => {
    playerGamepadInputPollSnapshot(upSnapshot(true))
    const popup = document.createElement("div")
    popup.setAttribute("data-slot", "dialog-popup")
    document.body.append(popup)
    playerGamepadInputPollSnapshot(upSnapshot(true))
    expect(playerDirectionalInputPeekPending()).toBeNull()
    expect(playerGamepadInputIsDirectionEngaged("up")).toBe(false)
    popup.remove()
    playerGamepadInputPollSnapshot(upSnapshot(true))
    expect(playerDirectionalInputPeekPending()).toBeNull()
    playerGamepadInputPollSnapshot(upSnapshot(false))
    playerGamepadInputPollSnapshot(upSnapshot(true))
    expect(playerDirectionalInputPeekPending()).toBe("up")
  })

  it("handles disconnect for the active pad", () => {
    playerGamepadInputPollSnapshot(upSnapshot(true))
    playerGamepadInputHandleDisconnect(0)
    expect(playerDirectionalInputPeekPending()).toBeNull()
  })

  it("ignores disconnect for a different pad index", () => {
    playerGamepadInputPollSnapshot(upSnapshot(true))
    playerGamepadInputHandleDisconnect(9)
    expect(playerDirectionalInputPeekPending()).toBe("up")
  })

  it("poll prefers test snapshot injection in browser", () => {
    window.__PLAYER_GAMEPAD_TEST_SNAPSHOT__ = upSnapshot(true)
    playerGamepadInputPoll(vi.fn(() => []))
    expect(playerDirectionalInputPeekPending()).toBe("up")
  })

  it("reads hardware gamepads when the test snapshot hook is unset", () => {
    window.__PLAYER_GAMEPAD_TEST_SNAPSHOT__ = null
    const pad = upSnapshot(true) as unknown as Gamepad
    playerGamepadInputPoll(vi.fn(() => [pad]))
    expect(playerDirectionalInputPeekPending()).toBe("up")
  })

  it("ignores disconnected slots in the gamepad list", () => {
    window.__PLAYER_GAMEPAD_TEST_SNAPSHOT__ = null
    playerGamepadInputPoll(
      vi.fn(() => [
        {
          ...upSnapshot(true),
          connected: false,
        } as unknown as Gamepad,
      ])
    )
    expect(playerDirectionalInputPeekPending()).toBeNull()
  })

  it("drops a disconnected snapshot without submitting", () => {
    playerGamepadInputPollSnapshot({
      ...upSnapshot(true),
      connected: false,
    })
    expect(playerDirectionalInputPeekPending()).toBeNull()
  })

  it("selects standard mapped pad when multiple are connected", () => {
    const generic = upSnapshot(true)
    const nonStandard = { ...generic, mapping: "", index: 1, id: "generic" }
    const standard = { ...generic, mapping: "standard", index: 2, id: "std" }

    playerGamepadInputPoll(
      vi.fn(() => [null, nonStandard as unknown as Gamepad, standard as unknown as Gamepad])
    )
    expect(playerDirectionalInputPeekPending()).toBe("up")
  })

  it("sticks to the active pad index when standard mapping is unavailable", () => {
    const padZeroUp = { ...upSnapshot(true), mapping: "", index: 0, id: "a" }
    const padOneUp = { ...upSnapshot(true), mapping: "", index: 1, id: "b" }
    const padOneNeutral = { ...upSnapshot(false), mapping: "", index: 1, id: "b" }

    const padsAtOne: (Gamepad | null)[] = []
    padsAtOne[1] = padOneUp as unknown as Gamepad

    playerGamepadInputPoll(vi.fn(() => padsAtOne))
    expect(playerDirectionalInputPeekPending()).toBe("up")

    playerDirectionalInputTryConsumeWhenReady(
      () => true,
      () => true
    )

    const padsStealAttempt: (Gamepad | null)[] = []
    padsStealAttempt[0] = padZeroUp as unknown as Gamepad
    padsStealAttempt[1] = padOneNeutral as unknown as Gamepad

    playerGamepadInputPoll(vi.fn(() => padsStealAttempt))
    expect(playerDirectionalInputPeekPending()).toBeNull()
    expect(playerGamepadInputIsDirectionEngaged("up")).toBe(false)
  })

  it("falls back to the first connected pad when nothing is active", () => {
    const only = { ...upSnapshot(true), mapping: "", index: 4, id: "only" }
    playerGamepadInputPoll(vi.fn(() => [only as unknown as Gamepad]))
    expect(playerDirectionalInputPeekPending()).toBe("up")
  })

  it("clears when no gamepads are connected", () => {
    playerGamepadInputPollSnapshot(upSnapshot(true))
    playerGamepadInputPoll(vi.fn(() => []))
    expect(playerDirectionalInputPeekPending()).toBeNull()
  })

  it("releases direction on snapshot disconnect", () => {
    playerGamepadInputPollSnapshot(upSnapshot(true))
    playerGamepadInputPollSnapshot(null)
    expect(playerGamepadInputIsDirectionEngaged("up")).toBe(false)
  })

  it("does not repeat submit while a direction stays engaged", () => {
    playerGamepadInputPollSnapshot(upSnapshot(true))
    playerDirectionalInputTryConsumeWhenReady(
      () => true,
      () => true
    )
    playerGamepadInputPollSnapshot(upSnapshot(true))
    expect(playerDirectionalInputPeekPending()).toBeNull()

    playerGamepadInputPollSnapshot(upSnapshot(false))
    playerGamepadInputPollSnapshot(upSnapshot(true))
    expect(playerDirectionalInputPeekPending()).toBe("up")
  })

  it("submits each cardinal once when multiple engage in one poll", () => {
    playerGamepadInputApplyActiveDirections(new Set(["up", "right"]), {
      allowSubmit: true,
    })
    expect(playerDirectionalInputPeekPending()).toBe("right")
    expect(playerGamepadInputIsDirectionEngaged("up")).toBe(true)
    expect(playerGamepadInputIsDirectionEngaged("right")).toBe(true)
  })

  it("releases engaged directions when apply sees them inactive", () => {
    playerGamepadInputApplyActiveDirections(new Set(["up"]), {
      allowSubmit: true,
    })
    playerGamepadInputApplyActiveDirections(new Set(), { allowSubmit: true })
    expect(playerGamepadInputIsDirectionEngaged("up")).toBe(false)
  })

  it("falls back to another pad when the active index disappears", () => {
    window.__PLAYER_GAMEPAD_TEST_SNAPSHOT__ = null
    playerGamepadInputPollSnapshot({ ...upSnapshot(true), index: 2 })
    playerGamepadInputPoll(
      vi.fn(() => [
        {
          ...upSnapshot(false),
          index: 0,
          mapping: "standard",
        } as unknown as Gamepad,
      ])
    )
    expect(playerGamepadInputActiveGamepadIndex()).toBe(0)
  })

  it("requires release after hardware quiescence before submitting", () => {
    playerGamepadInputPollSnapshot(upSnapshot(true))
    playerGamepadInputRequireHardwareQuiescence()
    expect(playerGamepadInputRequiresHardwareQuiescence()).toBe(true)
    playerGamepadInputPollSnapshot(upSnapshot(true))
    expect(playerDirectionalInputPeekPending()).toBeNull()
    playerGamepadInputPollSnapshot(upSnapshot(false))
    expect(playerGamepadInputRequiresHardwareQuiescence()).toBe(false)
    playerGamepadInputPollSnapshot(upSnapshot(true))
    expect(playerDirectionalInputPeekPending()).toBe("up")
  })

  it("isolates engagement when the active controller index changes", () => {
    playerGamepadInputPollSnapshot({ ...upSnapshot(true), index: 0 })
    playerGamepadInputPollSnapshot({ ...upSnapshot(true), index: 1 })
    expect(playerDirectionalInputPeekPending()).toBeNull()
    expect(playerGamepadInputRequiresHardwareQuiescence()).toBe(true)
  })

  it("ignores background polls while hidden or unfocused", () => {
    playerGamepadInputPollSnapshot(upSnapshot(true))
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden")
    playerGamepadInputPoll(() => [])
    expect(playerDirectionalInputPeekPending()).toBeNull()

  })

  it("tracks connected pad metadata for settings", () => {
    playerGamepadInputPollSnapshot({ ...upSnapshot(false), id: "Pad 1" })
    expect(playerGamepadInputPeekConnectedPadInfo()?.id).toBe("Pad 1")
  })
})