"use client"

import { VOXEL_BOUNDARY_PHYSICS } from "@modules/voxel"
import { worldDeriveBoundaryColliderLayout } from "@modules/world/utils/world-derive-boundary-collider-layout"
import { CuboidCollider, RigidBody } from "@workspace/three"

type WorldPhysicsPlayfieldProps = Readonly<{
  includeGround: boolean
}>

/** Invisible fixed colliders: optional fallback ground + four edge walls. */
export function WorldPhysicsPlayfield({
  includeGround,
}: WorldPhysicsPlayfieldProps) {
  const layout = worldDeriveBoundaryColliderLayout()

  return (
    <>
      {includeGround ? (
        <RigidBody colliders={false} friction={1} type="fixed">
          <CuboidCollider
            args={layout.ground.args}
            friction={VOXEL_BOUNDARY_PHYSICS.friction}
            position={layout.ground.position}
            restitution={VOXEL_BOUNDARY_PHYSICS.restitution}
          />
        </RigidBody>
      ) : null}
      {layout.walls.map((wall, index) => (
        <RigidBody
          colliders={false}
          friction={VOXEL_BOUNDARY_PHYSICS.friction}
          key={String(index)}
          type="fixed"
        >
          <CuboidCollider
            args={wall.args}
            friction={VOXEL_BOUNDARY_PHYSICS.friction}
            position={wall.position}
            restitution={VOXEL_BOUNDARY_PHYSICS.restitution}
          />
        </RigidBody>
      ))}
    </>
  )
}
