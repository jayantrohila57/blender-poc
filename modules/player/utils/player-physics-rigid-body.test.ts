import { PLAYER_PHYSICS } from "@modules/player/player-physics.constants"
import {
  playerPhysicsCuboidHalfExtents,
  playerPhysicsIsAtRest,
} from "@modules/player/utils/player-physics-rigid-body"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import { describe, expect, it } from "vitest"

describe("playerPhysicsCuboidHalfExtents", () => {
  it("matches centralized voxel cube half extent on every axis", () => {
    const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
    expect(playerPhysicsCuboidHalfExtents()).toEqual([half, half, half])
    expect(PLAYER_PHYSICS.cuboidHalfExtentsMeters[0]).toBe(half)
  })
})

describe("playerPhysicsIsAtRest", () => {
  it("treats low linear and angular speeds as resting", () => {
    expect(
      playerPhysicsIsAtRest(
        PLAYER_PHYSICS.restingLinearSpeedMetersPerSecond * 0.5,
        PLAYER_PHYSICS.restingAngularSpeedRadiansPerSecond * 0.5
      )
    ).toBe(true)
  })

  it("rejects motion above resting thresholds", () => {
    expect(
      playerPhysicsIsAtRest(
        PLAYER_PHYSICS.restingLinearSpeedMetersPerSecond + 0.01,
        0
      )
    ).toBe(false)
    expect(
      playerPhysicsIsAtRest(
        0,
        PLAYER_PHYSICS.restingAngularSpeedRadiansPerSecond + 0.01
      )
    ).toBe(false)
  })
})
