"use client"

import { SCENE_CAMERA_CONTROLS } from "@modules/scene/scene.constants"
import { MOUSE, OrbitControls, type OrbitControlsProps } from "@workspace/three"

type SceneCameraControlsProps = Readonly<Partial<OrbitControlsProps>>

export function SceneCameraControls(props: SceneCameraControlsProps = {}) {
  return (
    <OrbitControls
      makeDefault
      dampingFactor={SCENE_CAMERA_CONTROLS.dampingFactor}
      enableDamping
      enablePan
      enableRotate
      enableZoom
      maxDistance={SCENE_CAMERA_CONTROLS.maxDistance}
      maxPolarAngle={SCENE_CAMERA_CONTROLS.maxPolarAngleRadians}
      minDistance={SCENE_CAMERA_CONTROLS.minDistance}
      minPolarAngle={SCENE_CAMERA_CONTROLS.minPolarAngleRadians}
      mouseButtons={{
        LEFT: MOUSE.ROTATE,
        MIDDLE: MOUSE.DOLLY,
        RIGHT: MOUSE.PAN,
      }}
      target={SCENE_CAMERA_CONTROLS.target}
      {...props}
    />
  )
}

/**
 * @deprecated Orbit sandbox controls — the game uses fixed `SceneIsometricCamera`.
 */
export const CameraControls = SceneCameraControls
