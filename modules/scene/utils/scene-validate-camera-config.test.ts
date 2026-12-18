import { SCENE_CAMERA_CONFIGURATION } from "@modules/scene/scene-camera-config.constants"
import { sceneValidateCameraConfiguration } from "@modules/scene/utils/scene-validate-camera-config"
import { describe, expect, it } from "vitest"

describe("sceneValidateCameraConfiguration", () => {
  it("validates orthographic isometric defaults", () => {
    expect(() => sceneValidateCameraConfiguration()).not.toThrow()
    expect(SCENE_CAMERA_CONFIGURATION.mode).toBe("orthographic-isometric")
    expect(SCENE_CAMERA_CONFIGURATION.zoom.default).toBe(2)
  })

  it("rejects invalid clip, frustum, and zoom", () => {
    expect(() =>
      sceneValidateCameraConfiguration({
        ...SCENE_CAMERA_CONFIGURATION,
        clip: { near: 1, far: 0.5 },
      })
    ).toThrow(/clip planes/)
    expect(() =>
      sceneValidateCameraConfiguration({
        ...SCENE_CAMERA_CONFIGURATION,
        frustumHeightMeters: 0,
      })
    ).toThrow(/frustumHeightMeters/)
    expect(() =>
      sceneValidateCameraConfiguration({
        ...SCENE_CAMERA_CONFIGURATION,
        zoom: { ...SCENE_CAMERA_CONFIGURATION.zoom, min: 0 },
      })
    ).toThrow(/zoom bounds/)
    expect(() =>
      sceneValidateCameraConfiguration({
        ...SCENE_CAMERA_CONFIGURATION,
        tracking: {
          ...SCENE_CAMERA_CONFIGURATION.tracking,
          focusSmoothingPerSecond: 0,
        },
      })
    ).toThrow(/focusSmoothingPerSecond/)
  })
})
