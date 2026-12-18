import {
  playerDirectionalInputClear,
  playerDirectionalInputPeekPending,
} from "@modules/player/utils/player-directional-input"
import {
  playerGamepadInputPoll,
  playerGamepadInputResetState,
} from "@modules/player/utils/player-gamepad-input"
import { beforeEach, describe, expect, it, vi } from "vitest"

// @vitest-environment node

function upGamepad(): Gamepad {
  const buttons = Array.from({ length: 17 }, () => ({
    pressed: false,
    value: 0,
  }))
  buttons[12] = { pressed: true, value: 1 }
  return {
    axes: [0, 0],
    buttons,
    connected: true,
    id: "node",
    index: 0,
    mapping: "standard",
  } as Gamepad
}

describe("playerGamepadInput poll (node)", () => {
  beforeEach(() => {
    playerDirectionalInputClear()
    playerGamepadInputResetState()
  })

  it("reads connected pads when no browser test hook exists", () => {
    playerGamepadInputPoll(vi.fn(() => [upGamepad()]))
    expect(playerDirectionalInputPeekPending()).toBe("up")
  })

  it("disables injected snapshots when e2e flag is off", async () => {
    vi.stubEnv("NEXT_PUBLIC_PLAYER_INPUT_E2E", "")
    vi.resetModules()
    const gamepad = await import("@modules/player/utils/player-gamepad-input")
    const directional = await import(
      "@modules/player/utils/player-directional-input"
    )
    directional.playerDirectionalInputClear()
    gamepad.playerGamepadInputResetState()
    expect(gamepad.playerGamepadInputIsTestInjectionEnabled()).toBe(false)
  })
})