import { PLAYER_PHYSICS } from "@modules/player/player-physics.constants"
import {
  playerPhysicsApplyKinematicPose,
  playerPhysicsCanBeginControlledRoll,
  playerPhysicsCuboidHalfExtents,
  playerPhysicsEnterGroundedIdleMode,
  playerPhysicsEnterRollingMode,
  playerPhysicsEnterSimulatedMode,
  playerPhysicsIsAtRest,
  playerPhysicsReadPosition,
  playerPhysicsReadSpeeds,
} from "@modules/player/utils/player-physics-rigid-body"
import { Quaternion } from "@workspace/three"
import type { RapierRigidBody } from "@workspace/three"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import { describe, expect, it } from "vitest"

describe("playerPhysicsCuboidHalfExtents", () => {
  it("matches centralized voxel cube half extent on every axis", () => {
    const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
    expect(playerPhysicsCuboidHalfExtents()).toEqual([half, half, half])
    expect(PLAYER_PHYSICS.cuboidHalfExtentsMeters[0]).toBe(half)
  })
})

function createMockBody(): RapierRigidBody & {
  calls: {
    setBodyType: number[]
    setLinvel: unknown[]
    setAngvel: unknown[]
    sleep: number
    wakeUp: number
  }
} {
  const calls = {
    setBodyType: [] as number[],
    setLinvel: [] as unknown[],
    setAngvel: [] as unknown[],
    sleep: 0,
    wakeUp: 0,
  }
  const translation = { x: 0.5, y: 0.5, z: 0.5 }
  const rotation = { x: 0, y: 0, z: 0, w: 1 }
  return {
    calls,
    translation: () => translation,
    rotation: () => rotation,
    linvel: () => ({ x: 0, y: 0, z: 0 }),
    angvel: () => ({ x: 0, y: 0, z: 0 }),
    setLinvel: (v: unknown) => {
      calls.setLinvel.push(v)
    },
    setAngvel: (v: unknown) => {
      calls.setAngvel.push(v)
    },
    setBodyType: (type: number) => {
      calls.setBodyType.push(type)
    },
    setNextKinematicTranslation: () => {},
    setNextKinematicRotation: () => {},
    setTranslation: () => {},
    setRotation: () => {},
    sleep: () => {
      calls.sleep += 1
    },
    wakeUp: () => {
      calls.wakeUp += 1
    },
  } as RapierRigidBody & { calls: typeof calls }
}

describe("playerPhysicsReadPosition and speeds", () => {
  it("reads translation and speed magnitudes", () => {
    const body = createMockBody()
    expect(playerPhysicsReadPosition(body)).toEqual({ x: 0.5, y: 0.5, z: 0.5 })
    expect(playerPhysicsReadSpeeds(body).linearSpeedMetersPerSecond).toBe(0)
  })

  it("allows controlled roll when grounded and at rest", () => {
    expect(playerPhysicsCanBeginControlledRoll(createMockBody())).toBe(true)
  })
})

describe("playerPhysics mode transitions", () => {
  it("enters rolling kinematic mode with zero velocity", () => {
    const body = createMockBody()
    playerPhysicsEnterRollingMode(body)
    expect(body.calls.setBodyType).toContain(2)
  })

  it("applies kinematic pose and simulated modes", () => {
    const body = createMockBody()
    const position = { x: 1, y: 0.5, z: 2 }
    const quaternion = new Quaternion()
    playerPhysicsApplyKinematicPose(body, position, quaternion)
    playerPhysicsEnterSimulatedMode(body, position, quaternion)
    expect(body.calls.wakeUp).toBe(1)
    playerPhysicsEnterGroundedIdleMode(body, position, quaternion)
    expect(body.calls.setBodyType).toContain(2)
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
