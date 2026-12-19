"use client"

import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
import type { SceneChunk } from "@modules/scene/utils/scene-chunk.types"
import { CuboidCollider, RigidBody } from "@workspace/three"
import { memo } from "react"

const SceneChunkColliders = memo(function SceneChunkColliders({
  chunk,
}: Readonly<{ chunk: SceneChunk }>) {
  if (!chunk.colliderCount) return null
  return (
    <RigidBody colliders={false} type="fixed">
      {chunk.colliders.map((descriptor) => (
        <CuboidCollider
          args={descriptor.halfExtents}
          friction={descriptor.friction}
          key={`${descriptor.position}:${descriptor.halfExtents}`}
          position={descriptor.position}
          restitution={descriptor.restitution}
        />
      ))}
    </RigidBody>
  )
})

export function SceneVoxelColliderField() {
  const { chunks } = useSceneWorldVoxelSync()
  return (
    <>
      {Array.from(chunks.values(), (chunk) => (
        <SceneChunkColliders key={chunk.key} chunk={chunk} />
      ))}
    </>
  )
}
