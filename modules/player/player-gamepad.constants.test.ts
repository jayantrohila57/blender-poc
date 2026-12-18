import {
  PLAYER_GAMEPAD_POLL,
  PLAYER_GAMEPAD_STANDARD,
} from "@modules/player/player-gamepad.constants"
import { describe, expect, it } from "vitest"

describe("PLAYER_GAMEPAD_STANDARD", () => {
  it("uses W3C standard mapping indices", () => {
    expect(PLAYER_GAMEPAD_STANDARD.mappingId).toBe("standard")
    expect(PLAYER_GAMEPAD_STANDARD.stickEnterThreshold).toBeGreaterThan(
      PLAYER_GAMEPAD_STANDARD.stickExitThreshold
    )
    expect(PLAYER_GAMEPAD_POLL.preferStandardMapping).toBe(true)
  })
})