"use client"

import { sceneApplyRenderSettings } from "@modules/scene/utils/scene-voxel-rendering"
import { useThree } from "@workspace/three"
import { useEffect } from "react"

/** Applies baseline GL settings from `SCENE_RENDERING_CONFIGURATION` (no post stack yet). */
export function SceneRenderSettings() {
  const gl = useThree((state) => state.gl)

  useEffect(() => {
    sceneApplyRenderSettings(gl)
  }, [gl])

  return null
}
