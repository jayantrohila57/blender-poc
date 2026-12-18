"use client"

import { SceneGroundGrid } from "@modules/scene/components/scene-ground-grid"
import { SceneVoxelBlocks } from "@modules/scene/components/scene-voxel-blocks"
import { SCENE_CANVAS_LAYOUT } from "@modules/scene/scene.constants"

type SceneWorldFloorProps = Readonly<{
  groundFillColor: string
  gridColor: string
}>

export function SceneWorldFloor({
  gridColor,
  groundFillColor: _groundFillColor,
}: SceneWorldFloorProps) {
  return (
    <>
      <SceneVoxelBlocks />
      {SCENE_CANVAS_LAYOUT.groundGridVisible ? (
        <SceneGroundGrid color={gridColor} />
      ) : null}
    </>
  )
}
