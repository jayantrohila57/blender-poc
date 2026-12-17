"use client"

import {
  SCENE_CANVAS_ROOT_ID,
  SCENE_SKELETON_SHIMMER_STYLE,
  sceneResolveShellStyle,
} from "@workspace/three/modules/scene/scene.constants"
import type { SceneCanvasPlacement } from "@workspace/three/modules/scene/scene.types"

type SceneGameCanvasSkeletonProps = Readonly<{
  placement?: SceneCanvasPlacement
}>

export function SceneGameCanvasSkeleton({
  placement = "viewport",
}: SceneGameCanvasSkeletonProps) {
  return (
    <output
      id={SCENE_CANVAS_ROOT_ID}
      style={{ ...sceneResolveShellStyle(placement), display: "block" }}
      aria-busy="true"
      aria-label="Loading 3D canvas"
    >
      <div style={SCENE_SKELETON_SHIMMER_STYLE} />
    </output>
  )
}
