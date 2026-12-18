import { WORLD_PLAYER_ROLL_PHYSICS } from "@modules/world/world-player-roll.constants"
import { describe, expect, it } from "vitest"

describe("WORLD_PLAYER_ROLL_PHYSICS", () => {
  it("defines dense roll sampling for swept validation", () => {
    expect(WORLD_PLAYER_ROLL_PHYSICS.pathSampleCount).toBeGreaterThan(5)
  })
})