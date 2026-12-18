"use client"

import { environmentResolveLighting } from "@modules/environment"
import { ScenePhysicsProvider } from "@modules/physics"
import { SceneEnvironmentLighting } from "@modules/scene/components/scene-environment-lighting"
import { SceneIsometricCamera } from "@modules/scene/components/scene-isometric-camera"
import { SceneRenderSettings } from "@modules/scene/components/scene-render-settings"
import {
  SCENE_CANVAS_LAYOUT,
  SCENE_CANVAS_ROOT_ID,
  sceneResolveShellStyle,
} from "@modules/scene/scene.constants"
import type { SceneCanvasPlacement } from "@modules/scene/scene.types"
import { SCENE_RENDERING_CONFIGURATION } from "@modules/scene/scene-rendering.constants"
import { useSceneCanvasStore } from "@modules/scene/stores/scene-canvas-store"
import {
  VOXEL_MATERIAL_ROLE,
  voxelResolveSurfaceColorForRole,
} from "@modules/voxel"
import { WorldPhysicsPlayfield } from "@modules/world/components/world-physics-playfield"
import { Canvas } from "@workspace/three"
import { lazy, Suspense, useMemo } from "react"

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
  const gameEnvironment = useSceneCanvasStore((state) => state.gameEnvironment)
  const lighting = useMemo(
    () => environmentResolveLighting(gameEnvironment),
    [gameEnvironment]
  )

  return (
    <div
      id={SCENE_CANVAS_ROOT_ID}
      style={sceneResolveShellStyle(placement)}
      tabIndex={-1}
    >
      <Canvas
        dpr={[1, SCENE_RENDERING_CONFIGURATION.pixelRatioCap]}
        gl={{ antialias: SCENE_RENDERING_CONFIGURATION.antialias }}
        orthographic
        shadows={lighting.directional.castShadow}
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        <SceneRenderSettings />
        <SceneIsometricCamera />
        <SceneEnvironmentLighting lighting={lighting} />
        <Suspense fallback={null}>
          <SceneCanvasBackground color={gameEnvironment.canvasBackground} />
          <ScenePhysicsProvider>
            <SceneWorldRig>
              <WorldPhysicsPlayfield />
              <SceneGroundPlane
                color={voxelResolveSurfaceColorForRole(
                  VOXEL_MATERIAL_ROLE.groundFill
                )}
              />
              {SCENE_CANVAS_LAYOUT.groundGridVisible ? (
                <SceneGroundGrid color={gameEnvironment.grid} />
              ) : null}
              <ScenePlayer
                color={voxelResolveSurfaceColorForRole(
                  VOXEL_MATERIAL_ROLE.playerCube
                )}
              />
            </SceneWorldRig>
          </ScenePhysicsProvider>
        </Suspense>
      </Canvas>
    </div>
  )
}
