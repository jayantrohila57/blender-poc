"use client"

import { useSceneWorldSession } from "@modules/scene/components/scene-world-rig"
import { sceneChunkPlayfield } from "@modules/scene/utils/scene-chunk-playfield"
import {
  VOXEL_BOUNDARY_PHYSICS,
  VOXEL_HORIZONTAL_FACE_DELTAS,
} from "@modules/voxel"
import { CuboidCollider, RigidBody } from "@workspace/three"

export function ScenePhysicsPlayfield() {
  const { playableTileBounds } = useSceneWorldSession().getSpawnState()
  const { centerX, centerZ, halfWidth, halfDepth } =
    sceneChunkPlayfield(playableTileBounds)
  const {
    wallHalfThicknessMeters: thickness,
    wallHalfHeightMeters: height,
    friction,
    restitution,
  } = VOXEL_BOUNDARY_PHYSICS
  const outerX = halfWidth + thickness
  const outerZ = halfDepth + thickness

  return (
    <RigidBody colliders={false} type="fixed">
      {VOXEL_HORIZONTAL_FACE_DELTAS.map(({ tileX, tileZ }) => (
        <CuboidCollider
          key={`${tileX},${tileZ}`}
          args={[
            tileX ? thickness : outerX,
            height,
            tileZ ? thickness : outerZ,
          ]}
          position={[
            centerX + tileX * outerX,
            height,
            centerZ + tileZ * outerZ,
          ]}
          friction={friction}
          restitution={restitution}
        />
      ))}
    </RigidBody>
  )
}
