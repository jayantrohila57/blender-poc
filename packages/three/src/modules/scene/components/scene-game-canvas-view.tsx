"use client"

import { Canvas } from "@react-three/fiber"
import {
  SCENE_CANVAS_ROOT_ID,
  sceneResolveShellStyle,
} from "@workspace/three/modules/scene/scene.constants"
import type { SceneCanvasPlacement } from "@workspace/three/modules/scene/scene.types"
import { useSceneCanvasStore } from "@workspace/three/modules/scene/stores/scene-canvas-store"
import { lazy, Suspense } from "react"

const SceneCanvasBackground = lazy(() =>
  import(
    "@workspace/three/modules/scene/components/scene-canvas-background"
  ).then((module) => ({ default: module.SceneCanvasBackground }))
)

const SceneGroundPlane = lazy(() =>
  import("@workspace/three/modules/scene/components/scene-ground-plane").then(
    (module) => ({ default: module.SceneGroundPlane })
  )
)

const SceneGroundGrid = lazy(() =>
  import("@workspace/three/modules/scene/components/scene-ground-grid").then(
    (module) => ({ default: module.SceneGroundGrid })
  )
)

const SceneIsometricCamera = lazy(() =>
  import(
    "@workspace/three/modules/scene/components/scene-isometric-camera"
  ).then((module) => ({ default: module.SceneIsometricCamera }))
)

const ScenePlayer = lazy(() =>
  import("@workspace/three/modules/scene/components/scene-player").then(
    (module) => ({ default: module.ScenePlayer })
  )
)

type SceneGameCanvasViewProps = Readonly<{
  placement?: SceneCanvasPlacement
}>

export function SceneGameCanvasView({
  placement = "viewport",
}: SceneGameCanvasViewProps) {
  const theme = useSceneCanvasStore((state) => state.theme)

  return (
    <div id={SCENE_CANVAS_ROOT_ID} style={sceneResolveShellStyle(placement)}>
      <Canvas
        orthographic
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        <Suspense fallback={null}>
          <SceneIsometricCamera />
          <SceneCanvasBackground color={theme.background} />
          <SceneGroundPlane color={theme.muted} />
          <SceneGroundGrid color={theme.border} />
          <ScenePlayer color={theme.primary} />
        </Suspense>
      </Canvas>
    </div>
  )
}
