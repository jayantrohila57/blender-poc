"use client"

import {
  SCENE_CANVAS_ROOT_ID,
  SCENE_SHELL_STYLE,
  SCENE_SKELETON_SHIMMER_STYLE,
} from "@workspace/three/modules/scene/scene.constants"

export function SceneGameCanvasSkeleton() {
  return (
    <div
      id={SCENE_CANVAS_ROOT_ID}
      style={SCENE_SHELL_STYLE}
      aria-busy="true"
      aria-label="Loading 3D canvas"
      role="status"
    >
      <div style={SCENE_SKELETON_SHIMMER_STYLE} />
    </div>
  )
}
