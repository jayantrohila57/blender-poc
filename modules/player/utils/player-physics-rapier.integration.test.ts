import { PHYSICS_WORLD } from "@modules/physics"
import { PLAYER_PHYSICS } from "@modules/player/player-physics.constants"
import { describe, expect, it } from "vitest"

describe("Rapier runtime integration", () => {
  it("lets a dynamic cuboid rest on a fixed floor", async () => {
    const RAPIER = await import("@dimforge/rapier3d-compat")
    await RAPIER.init()

    const world = new RAPIER.World({
      x: 0,
      y: -PHYSICS_WORLD.gravityMetersPerSecondSquared,
      z: 0,
    })

    const half = PLAYER_PHYSICS.cuboidHalfExtentsMeters[0]
    const groundBody = world.createRigidBody(RAPIER.RigidBodyDesc.fixed())
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(10, 0.05, 10).setTranslation(0, -0.05, 0),
      groundBody
    )

    const cubeBody = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic().setTranslation(0, half + 0.2, 0)
    )
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(half, half, half)
        .setFriction(PLAYER_PHYSICS.friction)
        .setRestitution(PLAYER_PHYSICS.restitution),
      cubeBody
    )

    for (let step = 0; step < 120; step += 1) {
      world.step()
    }

    const y = cubeBody.translation().y
    expect(y).toBeGreaterThan(half - 0.02)
    expect(y).toBeLessThan(half + 0.08)

    const speed = cubeBody.linvel().y
    expect(Math.abs(speed)).toBeLessThan(
      PLAYER_PHYSICS.restingLinearSpeedMetersPerSecond
    )
  }, 15_000)

  it("switches kinematic to dynamic without residual velocity", async () => {
    const RAPIER = await import("@dimforge/rapier3d-compat")
    await RAPIER.init()

    const world = new RAPIER.World({
      x: 0,
      y: -PHYSICS_WORLD.gravityMetersPerSecondSquared,
      z: 0,
    })

    const half = PLAYER_PHYSICS.cuboidHalfExtentsMeters[0]
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, half, 0)
    )
    world.createCollider(RAPIER.ColliderDesc.cuboid(half, half, half), body)

    body.setLinvel({ x: 3, y: 2, z: -1 }, true)
    body.setAngvel({ x: 1, y: 0.5, z: 0.25 }, true)
    body.setBodyType(RAPIER.RigidBodyType.Dynamic, true)
    body.setLinvel({ x: 0, y: 0, z: 0 }, true)
    body.setAngvel({ x: 0, y: 0, z: 0 }, true)

    const lin = body.linvel()
    const ang = body.angvel()
    expect(Math.hypot(lin.x, lin.y, lin.z)).toBeLessThan(1e-6)
    expect(Math.hypot(ang.x, ang.y, ang.z)).toBeLessThan(1e-6)
  }, 15_000)
})
