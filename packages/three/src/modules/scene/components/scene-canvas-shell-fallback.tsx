"use client"

import {
  SCENE_CANVAS_ROOT_ID,
  SCENE_SHELL_STYLE,
} from "@workspace/three/modules/scene/scene.constants"

export function SceneCanvasShellFallback() {
  return (
    <div
      id={SCENE_CANVAS_ROOT_ID}
      style={SCENE_SHELL_STYLE}
      aria-busy="true"
      aria-label="Loading 3D canvas"
      role="status"
    />
  )
}
