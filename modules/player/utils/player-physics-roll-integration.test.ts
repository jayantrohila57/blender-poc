import { PHYSICS_WORLD } from "@modules/physics"
import { PLAYER_WORLD } from "@modules/player/player.constants"
import { playerCreateDirectionalInputPending } from "@modules/player/utils/player-directional-input"
import { VOXEL_UNIT } from "@modules/voxel"
import { describe, expect, it } from "vitest"

const HALF_PI = Math.PI / 2
const tileStep = VOXEL_UNIT.tileSizeMeters
const fixedDt = PHYSICS_WORLD.fixedTimestepSeconds
const rollDurationSeconds = tileStep / PLAYER_WORLD.moveSpeedMetersPerSecond
const rollAngularSpeed = HALF_PI / rollDurationSeconds

describe("player fixed-step roll integration", () => {
  it("completes a roll in a deterministic number of physics steps", () => {
    let angle = 0
    let steps = 0

    while (angle < HALF_PI - 1e-5) {
      angle = Math.min(HALF_PI, angle + rollAngularSpeed * fixedDt)
      steps += 1
    }

    expect(steps).toBe(Math.ceil(HALF_PI / (rollAngularSpeed * fixedDt)))
  })

  it("executes latest pending intent once per idle window", () => {
    const pending = playerCreateDirectionalInputPending()
    pending.submit("up")
    pending.submit("up")
    pending.submit("right")

    const direction = pending.tryConsumeWhenReady(
      () => true,
      () => true
    )
    expect(direction).toBe("right")
    expect(pending.hasPending()).toBe(false)
  })
})
