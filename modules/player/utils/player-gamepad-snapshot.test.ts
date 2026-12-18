import {
  type PlayerGamepadSnapshot,
  playerGamepadCollectActiveDirections,
  playerGamepadReadDpadDirections,
  playerGamepadResolveStickCardinal,
  playerGamepadSnapshotFromGamepad,
} from "@modules/player/utils/player-gamepad-snapshot"
import { describe, expect, it } from "vitest"

function snapshot(
  partial: Partial<PlayerGamepadSnapshot> &
    Pick<PlayerGamepadSnapshot, "buttons">
): PlayerGamepadSnapshot {
  return {
    axes: [0, 0],
    connected: true,
    id: "test-pad",
    index: 0,
    mapping: "standard",
    ...partial,
  }
}

function emptyButtons(length = 16) {
  return Array.from({ length }, () => ({ pressed: false, value: 0 }))
}

describe("playerGamepadSnapshot", () => {
  it("reads d-pad cardinals when standard buttons are pressed", () => {
    const buttons = emptyButtons()
    buttons[12] = { pressed: true, value: 1 }
    expect(playerGamepadReadDpadDirections(snapshot({ buttons }))).toEqual([
      "up",
    ])
  })

  it("reads d-pad from analog button value without pressed flag", () => {
    const buttons = emptyButtons()
    buttons[13] = { pressed: false, value: 0.9 }
    buttons[14] = { pressed: false, value: 0.8 }
    buttons[15] = { pressed: false, value: 0.75 }
    expect(playerGamepadReadDpadDirections(snapshot({ buttons }))).toEqual([
      "down",
      "left",
      "right",
    ])
  })

  it("ignores missing d-pad button entries", () => {
    expect(
      playerGamepadReadDpadDirections(
        snapshot({ buttons: [] as PlayerGamepadSnapshot["buttons"] })
      )
    ).toEqual([])
  })

  it("treats d-pad activation at value 0.5 as inactive", () => {
    const buttons = emptyButtons()
    buttons[12] = { pressed: false, value: 0.5 }
    expect(playerGamepadReadDpadDirections(snapshot({ buttons }))).toEqual([])
  })

  it("defaults missing stick axes to zero", () => {
    const latch = { latched: null as const }
    const thresholds = { enterThreshold: 0.5, exitThreshold: 0.25 }
    expect(
      playerGamepadResolveStickCardinal(snapshot({ axes: [] }), latch, thresholds)
    ).toBeNull()
    expect(
      playerGamepadResolveStickCardinal(snapshot({ axes: [0.9] }), latch, thresholds)
    ).toBe("right")
  })

  it("applies stick dead zone and hysteresis", () => {
    const latch = { latched: null as const }
    const thresholds = { enterThreshold: 0.5, exitThreshold: 0.25 }

    expect(
      playerGamepadResolveStickCardinal(snapshot({ axes: [0, 0] }), latch, thresholds)
    ).toBeNull()

    expect(
      playerGamepadResolveStickCardinal(
        snapshot({ axes: [0, -0.9] }),
        latch,
        thresholds
      )
    ).toBe("up")
    expect(
      playerGamepadResolveStickCardinal(
        snapshot({ axes: [0, -0.3] }),
        latch,
        thresholds
      )
    ).toBe("up")

    expect(
      playerGamepadResolveStickCardinal(snapshot({ axes: [0, 0] }), latch, thresholds)
    ).toBeNull()
  })

  it.each([
    { axes: [0.9, 0], direction: "right" as const },
    { axes: [-0.9, 0], direction: "left" as const },
    { axes: [0, 0.9], direction: "down" as const },
  ])("latches stick $direction until exit threshold", ({ axes, direction }) => {
    const latch = { latched: null as const }
    const thresholds = { enterThreshold: 0.5, exitThreshold: 0.25 }

    expect(
      playerGamepadResolveStickCardinal(snapshot({ axes }), latch, thresholds)
    ).toBe(direction)

    const releaseAxes =
      direction === "right"
        ? [0.1, 0]
        : direction === "left"
          ? [-0.1, 0]
          : direction === "down"
            ? [0, 0.1]
            : [0, -0.1]

    expect(
      playerGamepadResolveStickCardinal(
        snapshot({ axes: releaseAxes }),
        latch,
        thresholds
      )
    ).toBeNull()
  })

  it("can ignore stick input when disabled in preferences", () => {
    const active = playerGamepadCollectActiveDirections(
      snapshot({ axes: [0.9, 0] }),
      { latched: null },
      {
        stickThresholds: { enterThreshold: 0.45, exitThreshold: 0.25 },
        useDpad: false,
        useLeftStick: false,
      }
    )
    expect(active.size).toBe(0)
  })

  it("honours directional source preferences when collecting", () => {
    const buttons = emptyButtons()
    buttons[12] = { pressed: true, value: 1 }
    const dpadOnly = playerGamepadCollectActiveDirections(
      snapshot({ buttons }),
      { latched: null },
      {
        stickThresholds: { enterThreshold: 0.45, exitThreshold: 0.25 },
        useDpad: true,
        useLeftStick: false,
      }
    )
    expect(dpadOnly.has("up")).toBe(true)
  })

  it("collects stick and d-pad with d-pad taking set membership", () => {
    const buttons = emptyButtons()
    buttons[15] = { pressed: true, value: 1 }
    const active = playerGamepadCollectActiveDirections(
      snapshot({ axes: [0.9, 0], buttons }),
      { latched: null }
    )
    expect(active.has("right")).toBe(true)
    expect(active.has("left")).toBe(false)
  })

  it("maps live Gamepad objects into snapshots", () => {
    const pad = {
      axes: [0.1, 0.2],
      buttons: [{ pressed: true, value: 1 }],
      connected: true,
      id: "x",
      index: 2,
      mapping: "standard",
    } as Gamepad
    expect(playerGamepadSnapshotFromGamepad(pad).index).toBe(2)
  })
})