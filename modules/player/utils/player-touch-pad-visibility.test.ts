import {
  playerTouchPadMaxWidthMediaQuery,
  playerTouchPadShouldShow,
} from "@modules/player/utils/player-touch-pad-visibility"
import { describe, expect, it } from "vitest"

describe("playerTouchPadShouldShow", () => {
  it("builds the max-width media query from pad constants", () => {
    expect(playerTouchPadMaxWidthMediaQuery()).toBe("(max-width: 1279px)")
  })
  it("never shows above the max viewport width", () => {
    expect(
      playerTouchPadShouldShow({
        activeInputDevice: "touch",
        hasCoarsePointer: true,
        hasTouchCapability: true,
        viewportBelowMaxWidth: false,
      })
    ).toBe(false)
  })

  it("shows for coarse pointers on narrow viewports", () => {
    expect(
      playerTouchPadShouldShow({
        activeInputDevice: null,
        hasCoarsePointer: true,
        hasTouchCapability: false,
        viewportBelowMaxWidth: true,
      })
    ).toBe(true)
  })

  it("shows for hybrid touch-capable narrow viewports", () => {
    expect(
      playerTouchPadShouldShow({
        activeInputDevice: null,
        hasCoarsePointer: false,
        hasTouchCapability: true,
        viewportBelowMaxWidth: true,
      })
    ).toBe(true)
  })

  it("shows when touch is the active input on a narrow viewport", () => {
    expect(
      playerTouchPadShouldShow({
        activeInputDevice: "touch",
        hasCoarsePointer: false,
        hasTouchCapability: false,
        viewportBelowMaxWidth: true,
      })
    ).toBe(true)
  })
})