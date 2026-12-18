import {
  playerMovementAcceptsBufferedRoll,
  playerMovementIsScriptedPhase,
} from "@modules/player/utils/player-movement-gate"
import { describe, expect, it } from "vitest"

describe("player movement gates", () => {
  it("accepts buffered rolls only in idle", () => {
    expect(playerMovementAcceptsBufferedRoll("idle")).toBe(true)
    expect(playerMovementAcceptsBufferedRoll("rolling")).toBe(false)
  })

  it("treats rolling and settling as scripted", () => {
    expect(playerMovementIsScriptedPhase("rolling")).toBe(true)
    expect(playerMovementIsScriptedPhase("settling")).toBe(true)
    expect(playerMovementIsScriptedPhase("idle")).toBe(false)
    expect(playerMovementIsScriptedPhase("falling")).toBe(false)
  })
})