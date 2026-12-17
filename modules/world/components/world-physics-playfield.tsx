"use client"

import { worldDeriveBoundaryColliderLayout } from "@modules/world/utils/world-derive-boundary-collider-layout"
import { WORLD_BOUNDARY_PHYSICS } from "@modules/world/world-boundary.constants"
import { CuboidCollider, RigidBody } from "@workspace/three"

/** Invisible fixed colliders: floor + four edge walls. */
export function WorldPhysicsPlayfield() {
  const layout = worldDeriveBoundaryColliderLayout()

  return (
    <>
      <RigidBody colliders={false} friction={1} type="fixed">
        <CuboidCollider
          args={layout.ground.args}
          friction={WORLD_BOUNDARY_PHYSICS.friction}
          position={layout.ground.position}
          restitution={WORLD_BOUNDARY_PHYSICS.restitution}
        />
      </RigidBody>
      {layout.walls.map((wall, index) => (
        <RigidBody
          colliders={false}
          friction={WORLD_BOUNDARY_PHYSICS.friction}
          key={String(index)}
          type="fixed"
        >
          <CuboidCollider
            args={wall.args}
            friction={WORLD_BOUNDARY_PHYSICS.friction}
            position={wall.position}
            restitution={WORLD_BOUNDARY_PHYSICS.restitution}
          />
        </RigidBody>
      ))}
    </>
  )
}
