import { PHYSICS_WORLD } from "@modules/physics"
import { PLAYER_PHYSICS } from "@modules/player/player-physics.constants"
import { VOXEL_BOUNDARY_PHYSICS } from "@modules/voxel"
import { describe, expect, it } from "vitest"

describe("PLAYER_PHYSICS", () => {
  it("uses world gravity and playfield contact defaults", () => {
    expect(PLAYER_PHYSICS.gravityMetersPerSecondSquared).toBe(
      PHYSICS_WORLD.gravityMetersPerSecondSquared
    )
    expect(PLAYER_PHYSICS.friction).toBe(VOXEL_BOUNDARY_PHYSICS.friction)
    expect(PLAYER_PHYSICS.restitution).toBe(VOXEL_BOUNDARY_PHYSICS.restitution)
  })

  it("exposes positive mass and damping", () => {
    expect(PLAYER_PHYSICS.massKilograms).toBeGreaterThan(0)
    expect(PLAYER_PHYSICS.linearDamping).toBeGreaterThanOrEqual(0)
    expect(PLAYER_PHYSICS.angularDamping).toBeGreaterThanOrEqual(0)
  })
})
