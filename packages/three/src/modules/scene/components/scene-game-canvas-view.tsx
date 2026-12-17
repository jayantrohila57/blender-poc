"use client"

import { Canvas } from "@react-three/fiber"
import {
  SCENE_CANVAS_ROOT_ID,
  SCENE_SHELL_STYLE,
} from "@workspace/three/modules/scene/scene.constants"
import type { ThemeSceneColors } from "@workspace/three/modules/theme/theme.types"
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

type SceneGameCanvasViewProps = Readonly<{
  theme: ThemeSceneColors
}>

export function SceneGameCanvasView({ theme }: SceneGameCanvasViewProps) {
  return (
    <div id={SCENE_CANVAS_ROOT_ID} style={SCENE_SHELL_STYLE}>
      <Canvas
        style={{ width: "100%", height: "100%", display: "block" }}
        onCreated={({ gl }) => {
          gl.setClearColor(theme.background)
        }}
      >
        <Suspense fallback={null}>
          <SceneCanvasBackground color={theme.background} />
          <SceneGroundPlane color={theme.muted} />
        </Suspense>
      </Canvas>
    </div>
  )
}
