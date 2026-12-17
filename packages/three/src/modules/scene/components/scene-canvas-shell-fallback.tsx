"use client"

import {
  SCENE_CANVAS_ROOT_ID,
  sceneResolveShellStyle,
} from "@workspace/three/modules/scene/scene.constants"
import type { SceneCanvasPlacement } from "@workspace/three/modules/scene/scene.types"

type SceneCanvasShellFallbackProps = Readonly<{
  placement?: SceneCanvasPlacement
}>

export function SceneCanvasShellFallback({
  placement = "viewport",
}: SceneCanvasShellFallbackProps) {
  return (
    <output
      id={SCENE_CANVAS_ROOT_ID}
      style={{ ...sceneResolveShellStyle(placement), display: "block" }}
      aria-busy="true"
      aria-label="Loading 3D canvas"
    />
  )
}
