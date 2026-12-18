import {
  PLAYER_TOUCH_DIRECTION_LABELS,
  PLAYER_TOUCH_DIRECTION_TEST_IDS,
  PLAYER_TOUCH_PAD,
} from "@modules/player/player-touch.constants"
import { describe, expect, it } from "vitest"

describe("PLAYER_TOUCH_PAD", () => {
  it("defines viewport cap and control sizing classes", () => {
    expect(PLAYER_TOUCH_PAD.maxViewportWidthPx).toBe(1279)
    expect(PLAYER_TOUCH_PAD.controlSizeClassName.length).toBeGreaterThan(0)
    expect(PLAYER_TOUCH_DIRECTION_LABELS.up).toBe("Move up")
    expect(PLAYER_TOUCH_DIRECTION_TEST_IDS.right).toBe("player-touch-right")
  })
})