import {
  playerPhysicsCanStartControlledRoll,
  playerPhysicsHasGroundContact,
  playerPhysicsResolveMovementState,
} from "@modules/player/utils/player-physics-motion"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import { describe, expect, it } from "vitest"

const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters

describe("playerPhysicsResolveMovementState", () => {
  it("marks controlled rolls explicitly", () => {
    expect(
      playerPhysicsResolveMovementState({
        isControlledRoll: true,
        hasGroundContact: true,
        linearSpeedMetersPerSecond: 6,
        angularSpeedRadiansPerSecond: 1,
      })
    ).toBe("rolling")
  })

  it("detects falling when unsupported", () => {
    expect(
      playerPhysicsResolveMovementState({
        isControlledRoll: false,
        hasGroundContact: false,
        linearSpeedMetersPerSecond: 0.01,
        angularSpeedRadiansPerSecond: 0.01,
      })
    ).toBe("falling")
  })

  it("returns idle when grounded and at rest", () => {
    expect(
      playerPhysicsResolveMovementState({
        isControlledRoll: false,
        hasGroundContact: true,
        linearSpeedMetersPerSecond: 0.001,
        angularSpeedRadiansPerSecond: 0.001,
      })
    ).toBe("idle")
  })

  it("settles before returning to idle", () => {
    expect(
      playerPhysicsResolveMovementState({
        isControlledRoll: false,
        hasGroundContact: true,
        linearSpeedMetersPerSecond: 0.5,
        angularSpeedRadiansPerSecond: 0.01,
      })
    ).toBe("settling")
  })
})

describe("playerPhysicsCanStartControlledRoll", () => {
  it("requires ground contact and rest", () => {
    expect(
      playerPhysicsCanStartControlledRoll({
        hasGroundContact: false,
        linearSpeedMetersPerSecond: 0,
        angularSpeedRadiansPerSecond: 0,
      })
    ).toBe(false)
    expect(
      playerPhysicsCanStartControlledRoll({
        hasGroundContact: true,
        linearSpeedMetersPerSecond: 1,
        angularSpeedRadiansPerSecond: 0,
      })
    ).toBe(false)
    expect(
      playerPhysicsCanStartControlledRoll({
        hasGroundContact: true,
        linearSpeedMetersPerSecond: 0,
        angularSpeedRadiansPerSecond: 0,
      })
    ).toBe(true)
  })
})

describe("playerPhysicsHasGroundContact", () => {
  it("rejects cubes lifted too far above the ground plane", () => {
    expect(
      playerPhysicsHasGroundContact(
        {
          x: 0.5,
          y: half + 0.5,
          z: 0.5,
          quaternionX: 0,
          quaternionY: 0,
          quaternionZ: 0,
          quaternionW: 1,
        },
        half
      )
    ).toBe(false)
  })

  it("is true for a flat cube resting on y=0", () => {
    expect(
      playerPhysicsHasGroundContact(
        {
          x: 0.5,
          y: half,
          z: 0.5,
          quaternionX: 0,
          quaternionY: 0,
          quaternionZ: 0,
          quaternionW: 1,
        },
        half
      )
    ).toBe(true)
  })
})
