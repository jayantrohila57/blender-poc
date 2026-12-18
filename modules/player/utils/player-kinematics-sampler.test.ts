import { PLAYER_WORLD } from "@modules/player/player.constants"
import {
  playerKinematicsResetSample,
  playerKinematicsSampleSpeed,
} from "@modules/player/utils/player-kinematics-sampler"
import { beforeEach, describe, expect, it } from "vitest"

describe("playerKinematicsSampler", () => {
  beforeEach(() => {
    playerKinematicsResetSample(PLAYER_WORLD.initialPosition)
  })

  it("returns speed from successive samples", () => {
    const start = { ...PLAYER_WORLD.initialPosition }
    playerKinematicsResetSample(start)
    const speed = playerKinematicsSampleSpeed(
      { x: start.x + 1, y: start.y, z: start.z },
      0.5
    )
    expect(speed).toBe(2)
  })
})