import { SCENE_ISOMETRIC_CAMERA_RIG } from "@modules/scene/scene-isometric-camera.constants"
import { SCENE_VIEW_ZOOM } from "@modules/scene/scene-view.constants"
import { sceneValidateCameraConfiguration } from "@modules/scene/utils/scene-validate-camera-config"

/** Central orthographic / isometric camera behaviour (zoom store + rig). */
export const SCENE_CAMERA_CONFIGURATION = {
  mode: "orthographic-isometric" as const,
  rig: SCENE_ISOMETRIC_CAMERA_RIG,
  clip: {
    near: 0.1,
    far: 200,
  },
  /** Default vertical frustum extent; responsive helper may override. */
  frustumHeightMeters: 36.2,
  zoom: SCENE_VIEW_ZOOM,
  tracking: {
    strategy: "viewport-focus" as const,
    /** Exponential follow toward player centre (reduces ground shimmer while rolling). */
    focusSmoothingPerSecond: 14,
    /** Keep look-at height at resting cube centre during roll/settle arcs. */
    holdRestingCenterHeightDuringScriptedMovement: true,
  },
} as const

sceneValidateCameraConfiguration()
