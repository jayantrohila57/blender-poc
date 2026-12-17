"use client"

import {
  SCENE_CANVAS_ROOT_ID,
  SCENE_SHELL_STYLE,
  SCENE_SKELETON_SHIMMER_STYLE,
} from "@workspace/three/modules/scene/scene.constants"

export function SceneGameCanvasSkeleton() {
  return (
    <output
      id={SCENE_CANVAS_ROOT_ID}
      style={{ ...SCENE_SHELL_STYLE, display: "block" }}
      aria-busy="true"
      aria-label="Loading 3D canvas"
    >
      <div style={SCENE_SKELETON_SHIMMER_STYLE} />
    </output>
  )
}
