import { PLAYER_PHYSICS } from "@modules/player/player-physics.constants"
import { playerComputeDynamicSimulationStep } from "@modules/player/utils/player-apply-dynamic-simulation-step"
import { VOXEL_CUBE_BODY } from "@modules/voxel"
import type { RapierRigidBody } from "@workspace/three"
import { describe, expect, it } from "vitest"

function mockBody(pose: {
  x: number
  y: number
  z: number
  q?: { x: number; y: number; z: number; w: number }
  linvel?: { x: number; y: number; z: number }
  angvel?: { x: number; y: number; z: number }
}): RapierRigidBody {
  const translation = { x: pose.x, y: pose.y, z: pose.z }
  const rotation = pose.q ?? { x: 0, y: 0, z: 0, w: 1 }
  const lin = pose.linvel ?? { x: 0, y: 0, z: 0 }
  const ang = pose.angvel ?? { x: 0, y: 0, z: 0 }
  return {
    translation: () => translation,
    rotation: () => rotation,
    linvel: () => lin,
    angvel: () => ang,
  } as RapierRigidBody
}

const half = VOXEL_CUBE_BODY.cubeHalfExtentMeters
const groundedY = half

describe("playerComputeDynamicSimulationStep", () => {
  it("returns idle with tile sync when grounded and at rest", () => {
    const result = playerComputeDynamicSimulationStep(
      mockBody({ x: 0.5, y: groundedY, z: 0.5 }),
      half,
      0.01,
      "settling"
    )
    expect(result.movementState).toBe("idle")
    expect(result.syncTileWhenAtRest).toBe(true)
    expect(result.shouldSleep).toBe(true)
    expect(result.speedMetersPerSecond).toBe(0)
  })

  it("flags wake when idle in air", () => {
    const result = playerComputeDynamicSimulationStep(
      mockBody({ x: 0.5, y: groundedY + 0.5, z: 0.5 }),
      half,
      1,
      "idle"
    )
    expect(result.shouldWakeForFall).toBe(true)
    expect(result.movementState).toBe("falling")
  })

  it("uses sampled speed while settling", () => {
    const result = playerComputeDynamicSimulationStep(
      mockBody({
        x: 0.5,
        y: groundedY,
        z: 0.5,
        linvel: { x: PLAYER_PHYSICS.restingLinearSpeedMetersPerSecond + 0.2, y: 0, z: 0 },
      }),
      half,
      2.5,
      "falling"
    )
    expect(result.movementState).toBe("settling")
    expect(result.speedMetersPerSecond).toBe(2.5)
  })
})