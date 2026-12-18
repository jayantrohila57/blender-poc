import { WORLD_PLAYER_ROLL_PHYSICS } from "@modules/world/world-player-roll.constants"
import { describe, expect, it } from "vitest"

describe("WORLD_PLAYER_ROLL_PHYSICS", () => {
  it("defines coarse baseline plus bounded swept refinement", () => {
    expect(WORLD_PLAYER_ROLL_PHYSICS.pathSampleCount).toBeGreaterThanOrEqual(4)
    expect(WORLD_PLAYER_ROLL_PHYSICS.sweptMaxSubdivisionDepth).toBeGreaterThan(0)
    expect(WORLD_PLAYER_ROLL_PHYSICS.sweptMinSegmentRadians).toBeGreaterThan(0)
    expect(
      WORLD_PLAYER_ROLL_PHYSICS.sweptMaxCornerDisplacementMeters
    ).toBeGreaterThan(0)
  })
})