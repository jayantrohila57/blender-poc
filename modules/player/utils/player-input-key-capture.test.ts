import {
  playerInputKeyCaptureBegin,
  playerInputKeyCaptureEnd,
  playerInputKeyCaptureIsActive,
} from "@modules/player/utils/player-input-key-capture"
import { describe, expect, it } from "vitest"

describe("playerInputKeyCapture", () => {
  it("toggles capture mode", () => {
    expect(playerInputKeyCaptureIsActive()).toBe(false)
    playerInputKeyCaptureBegin()
    expect(playerInputKeyCaptureIsActive()).toBe(true)
    playerInputKeyCaptureEnd()
    expect(playerInputKeyCaptureIsActive()).toBe(false)
  })
})