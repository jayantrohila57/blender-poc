import { PHYSICS_WORLD } from "@modules/physics"
import { PLAYER_PHYSICS } from "@modules/player/player-physics.constants"
import { worldBuildVoxelColliderDescriptors } from "@modules/world/utils/world-build-voxel-collider-descriptors"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { describe, expect, it } from "vitest"

describe("voxel floor Rapier integration", () => {
  it("supports the player cube at y = 0.5 on seeded floor colliders", async () => {
    const RAPIER = await import("@dimforge/rapier3d-compat")
    await RAPIER.init()

    const session = worldCreateIsolatedGameSession()
    const { colliders } = worldBuildVoxelColliderDescriptors(
      session.createSnapshot()
    )
    expect(colliders.length).toBe(400)

    const world = new RAPIER.World({
      x: 0,
      y: -PHYSICS_WORLD.gravityMetersPerSecondSquared,
      z: 0,
    })

    const floorBody = world.createRigidBody(RAPIER.RigidBodyDesc.fixed())
    for (const descriptor of colliders) {
      const [hx, hy, hz] = descriptor.halfExtents
      const [x, y, z] = descriptor.position
      world.createCollider(
        RAPIER.ColliderDesc.cuboid(hx, hy, hz)
          .setTranslation(x, y, z)
          .setFriction(descriptor.friction)
          .setRestitution(descriptor.restitution),
        floorBody
      )
    }

    const half = PLAYER_PHYSICS.cuboidHalfExtentsMeters[0]
    const cubeBody = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic().setTranslation(0, half + 0.2, 0)
    )
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(half, half, half)
        .setFriction(PLAYER_PHYSICS.friction)
        .setRestitution(PLAYER_PHYSICS.restitution),
      cubeBody
    )

    for (let step = 0; step < 180; step += 1) {
      world.step()
    }

    const y = cubeBody.translation().y
    expect(y).toBeGreaterThan(half - 0.02)
    expect(y).toBeLessThan(half + 0.08)
  }, 20_000)
})
