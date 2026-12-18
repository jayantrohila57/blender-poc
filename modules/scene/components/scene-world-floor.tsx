"use client"

import { SceneGroundGrid } from "@modules/scene/components/scene-ground-grid"
import { SceneGroundPlane } from "@modules/scene/components/scene-ground-plane"
import { SceneVoxelBlocks } from "@modules/scene/components/scene-voxel-blocks"
import { useSceneWorldVoxelSync } from "@modules/scene/components/scene-world-voxel-sync-provider"
import { SCENE_CANVAS_LAYOUT } from "@modules/scene/scene.constants"

type SceneWorldFloorProps = Readonly<{
  groundFillColor: string
  gridColor: string
}>

export function SceneWorldFloor({
  groundFillColor,
  gridColor,
}: SceneWorldFloorProps) {
  const { hasVoxelFloor } = useSceneWorldVoxelSync()

  return (
    <>
      <SceneVoxelBlocks />
      {hasVoxelFloor ? null : (
        <SceneGroundPlane color={groundFillColor} />
      )}
      {SCENE_CANVAS_LAYOUT.groundGridVisible ? (
        <SceneGroundGrid color={gridColor} />
      ) : null}
    </>
  )
}