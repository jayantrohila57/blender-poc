"use client"

import { usePlayerStore } from "@modules/player"
import { SCENE_ISOMETRIC_CAMERA } from "@modules/scene/scene.constants"
import { SCENE_CAMERA_CONFIGURATION } from "@modules/scene/scene-camera-config.constants"
import { useSceneViewStore } from "@modules/scene/stores/scene-view-store"
import {
  sceneComputeIsometricCameraPosition,
  sceneFitOrthographicFrustum,
  sceneIsometricFrustumHeightMeters,
} from "@modules/scene/utils/scene-isometric-camera"
import { sceneResolveViewFrustumHeightMeters } from "@modules/scene/utils/scene-resolve-view-frustum-height"
import {
  sceneResolveViewportFocusGoal,
  sceneSmoothViewportFocus,
} from "@modules/scene/utils/scene-smooth-viewport-focus"
import { sceneViewportFocusVector } from "@modules/scene/utils/scene-viewport-focus"
import {
  type Mesh,
  type OrthographicCamera as OrthographicCameraImpl,
  useFrame,
  useThree,
  Vector3,
} from "@workspace/three"
import { type RefObject, useLayoutEffect, useMemo, useRef } from "react"

type SceneIsometricCameraProps = Readonly<{
  frustumHeightMeters?: number
  playerMesh?: RefObject<Mesh | null>
}>

export function SceneIsometricCamera({
  playerMesh,
  frustumHeightMeters = sceneIsometricFrustumHeightMeters(),
}: SceneIsometricCameraProps = {}) {
  const viewZoom = useSceneViewStore((state) => state.viewZoom)
  const size = useThree((state) => state.size)
  const set = useThree((state) => state.set)
  const get = useThree((state) => state.get)
  const cameraRef = useRef<OrthographicCameraImpl>(null)
  const focusRef = useRef(sceneViewportFocusVector())
  const focusGoalRef = useRef(new Vector3())
  const focusSampleRef = useRef(new Vector3())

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

    const defaultCamera = get().camera
    camera.position.copy(focusRef.current).add(cameraOffset)
    camera.lookAt(focusRef.current)
    set({ camera })

    return () => {
      set({ camera: defaultCamera })
    }
  }, [get, set, cameraOffset])

  useLayoutEffect(() => {
    if (!cameraRef.current) return
    sceneFitOrthographicFrustum(
      cameraRef.current,
      size.width / Math.max(size.height, 1),
      sceneResolveViewFrustumHeightMeters(viewZoom, frustumHeightMeters)
    )
  }, [size.width, size.height, viewZoom, frustumHeightMeters])

  useFrame((_, deltaSeconds) => {
    const camera = cameraRef.current
    if (!camera) {
      return
    }

    const { tracking } = SCENE_CAMERA_CONFIGURATION
    const { motion, position } = usePlayerStore.getState()
    const sample =
      playerMesh?.current?.getWorldPosition(focusSampleRef.current) ??
      sceneViewportFocusVector(focusSampleRef.current)
    sceneResolveViewportFocusGoal({
      holdRestingCenterHeightDuringScriptedMovement:
        tracking.holdRestingCenterHeightDuringScriptedMovement,
      movementState: motion.phase,
      restingCenterHeightMeters:
        motion.phase === "rolling" ? motion.origin.y + motion.rise : position.y,
      source: sample,
      target: focusGoalRef.current,
    })
    sceneSmoothViewportFocus({
      current: focusRef.current,
      deltaSeconds,
      focusSmoothingPerSecond: tracking.focusSmoothingPerSecond,
      goal: focusGoalRef.current,
    })

    camera.position.copy(focusRef.current).add(cameraOffset)
    camera.updateMatrixWorld()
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
