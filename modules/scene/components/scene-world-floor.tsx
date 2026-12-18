"use client"

import { SceneGroundGrid } from "@modules/scene/components/scene-ground-grid"
import { SceneGroundPlane } from "@modules/scene/components/scene-ground-plane"
import { SceneVoxelBlocks } from "@modules/scene/components/scene-voxel-blocks"
import { useSceneWorldSession } from "@modules/scene/components/scene-world-rig"
import { SCENE_CANVAS_LAYOUT } from "@modules/scene/scene.constants"
import { sceneSubscribeWorldVoxelRenderState } from "@modules/scene/utils/scene-subscribe-world-voxel-render-state"
import { worldSessionHasRenderableVoxels } from "@modules/world/utils/world-session-rendering"
import { useEffect, useState } from "react"

type SceneWorldFloorProps = Readonly<{
  groundFillColor: string
  gridColor: string
}>

export function SceneWorldFloor({
  groundFillColor,
  gridColor,
}: SceneWorldFloorProps) {
  const session = useSceneWorldSession()
  const [hideDecorativeGround, setHideDecorativeGround] = useState(() =>
    worldSessionHasRenderableVoxels(session)
  )

  useEffect(() => {
    return sceneSubscribeWorldVoxelRenderState(session, (state) => {
      setHideDecorativeGround(state.instanceCount > 0)
    })
  }, [session])

  return (
    <>
      <SceneVoxelBlocks />
      {hideDecorativeGround ? null : (
        <SceneGroundPlane color={groundFillColor} />
      )}
      {SCENE_CANVAS_LAYOUT.groundGridVisible ? (
        <SceneGroundGrid color={gridColor} />
      ) : null}
    </>
  )
}