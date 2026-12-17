"use client"

import { ScenePhysicsProvider } from "@modules/physics"
import { SceneIsometricCamera } from "@modules/scene/components/scene-isometric-camera"
import {
  SCENE_CANVAS_LAYOUT,
  SCENE_CANVAS_ROOT_ID,
  sceneResolveShellStyle,
} from "@modules/scene/scene.constants"
import type { SceneCanvasPlacement } from "@modules/scene/scene.types"
import { useSceneCanvasStore } from "@modules/scene/stores/scene-canvas-store"
import { WorldPhysicsPlayfield } from "@modules/world/components/world-physics-playfield"
import { Canvas } from "@workspace/three"
import { lazy, Suspense } from "react"

const SceneCanvasBackground = lazy(() =>
  import("@modules/scene/components/scene-canvas-background").then(
    (module) => ({ default: module.SceneCanvasBackground })
  )
)

const SceneWorldRig = lazy(() =>
  import("@modules/scene/components/scene-world-rig").then((module) => ({
    default: module.SceneWorldRig,
  }))
)

const SceneGroundPlane = lazy(() =>
  import("@modules/scene/components/scene-ground-plane").then((module) => ({
    default: module.SceneGroundPlane,
  }))
)

const SceneGroundGrid = lazy(() =>
  import("@modules/scene/components/scene-ground-grid").then((module) => ({
    default: module.SceneGroundGrid,
  }))
)

const ScenePlayer = lazy(() =>
  import("@modules/scene/components/scene-player").then((module) => ({
    default: module.ScenePlayer,
  }))
)

type SceneGameCanvasViewProps = Readonly<{
  placement?: SceneCanvasPlacement
}>

export function SceneGameCanvasView({
  placement = "viewport",
}: SceneGameCanvasViewProps) {
  const theme = useSceneCanvasStore((state) => state.theme)

  return (
    <div
      id={SCENE_CANVAS_ROOT_ID}
      style={sceneResolveShellStyle(placement)}
      tabIndex={-1}
    >
      <Canvas
        orthographic
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        <SceneIsometricCamera />
        <Suspense fallback={null}>
          <SceneCanvasBackground color={theme.background} />
          <ScenePhysicsProvider>
            <SceneWorldRig>
              <WorldPhysicsPlayfield />
              <SceneGroundPlane color={theme.muted} />
              {SCENE_CANVAS_LAYOUT.groundGridVisible ? (
                <SceneGroundGrid color={theme.border} />
              ) : null}
              <ScenePlayer color={theme.primary} />
            </SceneWorldRig>
          </ScenePhysicsProvider>
        </Suspense>
      </Canvas>
    </div>
  )
}
