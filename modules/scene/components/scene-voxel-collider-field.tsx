"use client"

import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
import { CuboidCollider, RigidBody } from "@workspace/three"

export function SceneVoxelColliderField() {
  const { colliders, revision } = useSceneWorldVoxelSync()

  if (colliders.length === 0) {
    return null
  }

  return (
    <RigidBody colliders={false} key={`voxel-colliders-${revision}`} type="fixed">
      {colliders.map((descriptor) => (
        <CuboidCollider
          args={descriptor.halfExtents}
          friction={descriptor.friction}
          key={`${descriptor.cell.cellX},${descriptor.cell.cellY},${descriptor.cell.cellZ}`}
          position={descriptor.position}
          restitution={descriptor.restitution}
        />
      ))}
    </RigidBody>
  )
}