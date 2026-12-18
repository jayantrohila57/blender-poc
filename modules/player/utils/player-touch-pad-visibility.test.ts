import { PLAYER_INPUT_E2E_ENABLED } from "@modules/player/player-input-e2e.constants"
import {
  playerTouchPadMaxWidthMediaQuery,
  playerTouchPadShouldShow,
} from "@modules/player/utils/player-touch-pad-visibility"
import { describe, expect, it } from "vitest"

const base = {
  activeInputDevice: null,
  hasAnyCoarsePointer: false,
  hasCoarsePointer: false,
  hasTouchCapability: false,
  touchPadVisibility: "auto" as const,
  viewportBelowMaxWidth: true,
}

describe("playerTouchPadShouldShow", () => {
  it("builds the max-width media query from pad constants", () => {
    expect(playerTouchPadMaxWidthMediaQuery()).toBe("(max-width: 1279px)")
  })

  it("respects hidden and always modes", () => {
    expect(
      playerTouchPadShouldShow({
        ...base,
        hasCoarsePointer: true,
        touchPadVisibility: "hidden",
      })
    ).toBe(false)
    expect(
      playerTouchPadShouldShow({
        ...base,
        touchPadVisibility: "always",
        viewportBelowMaxWidth: false,
      })
    ).toBe(true)
  })

  it("shows always before e2e auto shortcuts", () => {
    expect(
      playerTouchPadShouldShow({
        ...base,
        touchPadVisibility: "always",
        viewportBelowMaxWidth: false,
      })
    ).toBe(true)
  })

  it("never shows above the max viewport width without touch capability", () => {
    expect(
      playerTouchPadShouldShow({
        ...base,
        viewportBelowMaxWidth: false,
      })
    ).toBe(PLAYER_INPUT_E2E_ENABLED)
  })

  it("shows for coarse pointers on narrow viewports in auto mode", () => {
    expect(
      playerTouchPadShouldShow({
        ...base,
        hasCoarsePointer: true,
      })
    ).toBe(true)
  })

  it("shows on large touchscreens when coarse touch is available", () => {
    expect(
      playerTouchPadShouldShow({
        ...base,
        hasAnyCoarsePointer: true,
        hasTouchCapability: true,
        viewportBelowMaxWidth: false,
      })
    ).toBe(true)
  })

  it("shows when touch is the active input on a narrow viewport", () => {
    expect(
      playerTouchPadShouldShow({
        ...base,
        activeInputDevice: "touch",
      })
    ).toBe(true)
  })
})