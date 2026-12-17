"use client"

import { SCENE_ISOMETRIC_CAMERA } from "@modules/scene/scene.constants"
import {
  sceneComputeIsometricCameraPosition,
  sceneFitOrthographicFrustum,
  sceneIsometricFrustumHeightMeters,
} from "@modules/scene/utils/scene-isometric-camera"
import {
  type OrthographicCamera as OrthographicCameraImpl,
  useThree,
  Vector3,
} from "@workspace/three"
import { useLayoutEffect, useMemo, useRef } from "react"

type SceneIsometricCameraProps = Readonly<{
  frustumHeightMeters?: number
}>

const lookAtTarget = new Vector3(...SCENE_ISOMETRIC_CAMERA.lookAt)

export function SceneIsometricCamera({
  frustumHeightMeters = sceneIsometricFrustumHeightMeters(),
}: SceneIsometricCameraProps = {}) {
  const size = useThree((state) => state.size)
  const set = useThree((state) => state.set)
  const defaultCamera = useThree((state) => state.camera)
  const cameraRef = useRef<OrthographicCameraImpl>(null)

  const position = useMemo(
    () =>
      sceneComputeIsometricCameraPosition(
        SCENE_ISOMETRIC_CAMERA.distanceMeters,
        SCENE_ISOMETRIC_CAMERA.horizontalAngleRadians,
        SCENE_ISOMETRIC_CAMERA.elevationRadians
      ),
    []
  )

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

  useLayoutEffect(() => {
    const camera = cameraRef.current
    if (!camera) {
      return
    }

    camera.position.set(...position)
    camera.lookAt(lookAtTarget)
    camera.updateMatrixWorld()

    const aspect = size.width / Math.max(size.height, 1)
    sceneFitOrthographicFrustum(camera, aspect, frustumHeightMeters)
  }, [frustumHeightMeters, position, size.height, size.width])

  return (
    <orthographicCamera
      ref={cameraRef}
      far={SCENE_ISOMETRIC_CAMERA.far}
      near={SCENE_ISOMETRIC_CAMERA.near}
      position={position}
      zoom={1}
    />
  )
}

/** @deprecated Use `SceneIsometricCamera` */
export const IsometricCamera = SceneIsometricCamera
