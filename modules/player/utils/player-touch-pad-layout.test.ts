import { PLAYER_TOUCH_PAD } from "@modules/player/player-touch.constants"
import {
  playerTouchPadControlSizeClassName,
  playerTouchPadPositionClassName,
} from "@modules/player/utils/player-touch-pad-layout"
import { describe, expect, it } from "vitest"

describe("playerTouchPadLayout", () => {
  it("maps size tokens to classes", () => {
    expect(playerTouchPadControlSizeClassName("small")).toContain("size-12")
    expect(playerTouchPadControlSizeClassName("medium")).toBe(
      PLAYER_TOUCH_PAD.controlSizeClassName
    )
    expect(playerTouchPadControlSizeClassName("large")).toContain("size-16")
  })

  it("maps position to flex justification", () => {
    expect(playerTouchPadPositionClassName("left")).toContain("justify-start")
    expect(playerTouchPadPositionClassName("right")).toContain("justify-end")
  })
})