"use client"

import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
import { WorldPhysicsPlayfield } from "@modules/world"

export function ScenePhysicsPlayfield() {
  const { hasVoxelFloor } = useSceneWorldVoxelSync()
  return <WorldPhysicsPlayfield includeGround={!hasVoxelFloor} />
}
