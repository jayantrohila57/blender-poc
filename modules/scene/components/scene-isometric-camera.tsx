"use client"

import { SCENE_ISOMETRIC_CAMERA } from "@modules/scene/scene.constants"
import { useSceneViewStore } from "@modules/scene/stores/scene-view-store"
import {
  sceneComputeIsometricCameraPosition,
  sceneFitOrthographicFrustum,
  sceneIsometricFrustumHeightMeters,
} from "@modules/scene/utils/scene-isometric-camera"
import { sceneResolveViewFrustumHeightMeters } from "@modules/scene/utils/scene-resolve-view-frustum-height"
import { sceneViewportFocusVector } from "@modules/scene/utils/scene-viewport-focus"
import {
  type OrthographicCamera as OrthographicCameraImpl,
  useFrame,
  useThree,
  Vector3,
} from "@workspace/three"
import { useLayoutEffect, useMemo, useRef } from "react"

type SceneIsometricCameraProps = Readonly<{
  frustumHeightMeters?: number
}>

export function SceneIsometricCamera({
  frustumHeightMeters = sceneIsometricFrustumHeightMeters(),
}: SceneIsometricCameraProps = {}) {
  const viewZoom = useSceneViewStore((state) => state.viewZoom)
  const size = useThree((state) => state.size)
  const set = useThree((state) => state.set)
  const defaultCamera = useThree((state) => state.camera)
  const cameraRef = useRef<OrthographicCameraImpl>(null)
  const focusRef = useRef(sceneViewportFocusVector())

  const cameraOffset = useMemo(() => {
    const eye = new Vector3(
      ...sceneComputeIsometricCameraPosition(
        SCENE_ISOMETRIC_CAMERA.distanceMeters,
        SCENE_ISOMETRIC_CAMERA.horizontalAngleRadians,
        SCENE_ISOMETRIC_CAMERA.elevationRadians
      )
    )
    const lookAt = new Vector3(...SCENE_ISOMETRIC_CAMERA.lookAt)
    return eye.sub(lookAt)
  }, [])

  useLayoutEffect(() => {
    const camera = cameraRef.current
    if (!camera) {
      return
    }

    set({ camera })

    return () => {
      set({ camera: defaultCamera })
    }
  }, [defaultCamera, set])

  useFrame(() => {
    const camera = cameraRef.current
    if (!camera) {
      return
    }

    sceneViewportFocusVector(focusRef.current)
    camera.position.copy(focusRef.current).add(cameraOffset)
    camera.lookAt(focusRef.current)
    camera.updateMatrixWorld()

    const aspect = size.width / Math.max(size.height, 1)
    const frustumHeight = sceneResolveViewFrustumHeightMeters(
      viewZoom,
      frustumHeightMeters
    )
    sceneFitOrthographicFrustum(camera, aspect, frustumHeight)
  })

  return (
    <orthographicCamera
      far={SCENE_ISOMETRIC_CAMERA.far}
      near={SCENE_ISOMETRIC_CAMERA.near}
      ref={cameraRef}
      zoom={1}
    />
  )
}

/** @deprecated Use `SceneIsometricCamera` */
export const IsometricCamera = SceneIsometricCamera
