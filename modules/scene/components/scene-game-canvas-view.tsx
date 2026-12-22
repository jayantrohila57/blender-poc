"use client"

import {
  environmentGetLevelAtmosphere,
  environmentResolveLighting,
  useEnvironmentLevelBiome,
} from "@modules/environment"
import { ScenePhysicsProvider } from "@modules/physics"
import { usePlayerStore } from "@modules/player"
import { SceneEnvironmentLighting } from "@modules/scene/components/scene-environment-lighting"
import { SceneIsometricCamera } from "@modules/scene/components/scene-isometric-camera"
import { SceneRenderSettings } from "@modules/scene/components/scene-render-settings"
import {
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
import { Canvas, type Group, type Mesh, useFrame } from "@workspace/three"
import { lazy, Suspense, useMemo, useRef } from "react"

const ScenePhysicsPlayfield = lazy(() =>
  import("@modules/scene/components/scene-physics-playfield").then(
    (module) => ({
      default: module.ScenePhysicsPlayfield,
    })
  )
)

const SceneVoxelColliderField = lazy(() =>
  import("@modules/scene/components/scene-voxel-collider-field").then(
    (module) => ({
      default: module.SceneVoxelColliderField,
    })
  )
)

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

const SceneWorldFloor = lazy(() =>
  import("@modules/scene/components/scene-world-floor").then((module) => ({
    default: module.SceneWorldFloor,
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
  const baseEnvironment = useSceneCanvasStore((state) => state.gameEnvironment)
  const biome = useEnvironmentLevelBiome((s) => s.biome)
  const atmosphere = environmentGetLevelAtmosphere(biome)
  const gameEnvironment = useMemo(
    () => ({ ...baseEnvironment, ...atmosphere?.tokens }),
    [baseEnvironment, atmosphere]
  )
  const playerMesh = useRef<Mesh>(null)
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
        dpr={[
          1,
          atmosphere?.maxPixelRatio ??
            SCENE_RENDERING_CONFIGURATION.pixelRatioCap,
        ]}
        gl={{ antialias: SCENE_RENDERING_CONFIGURATION.antialias }}
        orthographic
        shadows={lighting.directional.castShadow}
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        <SceneRenderSettings />
        <SceneIsometricCamera playerMesh={playerMesh} />
        <SceneEnvironmentLighting lighting={lighting} />
        {atmosphere?.playerLight && (
          <ScenePlayerLantern {...atmosphere.playerLight} />
        )}
        <Suspense fallback={null}>
          <SceneCanvasBackground color={gameEnvironment.canvasBackground} />
          <ScenePhysicsProvider>
            <SceneWorldRig>
              <ScenePhysicsPlayfield />
              <SceneVoxelColliderField />
              <SceneWorldFloor
                gridColor={gameEnvironment.grid}
                groundFillColor={voxelResolveSurfaceColorForRole(
                  VOXEL_MATERIAL_ROLE.groundFill
                )}
              />
              <ScenePlayer
                playerMesh={playerMesh}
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

function ScenePlayerLantern({
  color,
  intensity,
  distance,
}: Readonly<{ color: string; intensity: number; distance: number }>) {
  const ref = useRef<Group>(null)
  useFrame(() => {
    const p = usePlayerStore.getState().position
    ref.current?.position.set(p.x, p.y + 2.5, p.z)
  })
  return (
    <group ref={ref}>
      <pointLight
        color={color}
        intensity={intensity}
        distance={distance}
        decay={2}
      />
    </group>
  )
}
