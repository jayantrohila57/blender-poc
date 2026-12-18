"use client"

import { SCENE_RENDERING_CONFIGURATION } from "@modules/scene/scene-rendering.constants"
import {
  ACESFilmicToneMapping,
  NoToneMapping,
  useThree,
} from "@workspace/three"
import { useEffect } from "react"

/** Applies baseline GL settings from `SCENE_RENDERING_CONFIGURATION` (no post stack yet). */
export function SceneRenderSettings() {
  const gl = useThree((state) => state.gl)

  useEffect(() => {
    const { toneMapping } = SCENE_RENDERING_CONFIGURATION

    if (!toneMapping.enabled) {
      gl.toneMapping = NoToneMapping
      gl.toneMappingExposure = 1
      return
    }

    gl.toneMapping = ACESFilmicToneMapping
    gl.toneMappingExposure = toneMapping.exposure
  }, [gl])

  return null
}
