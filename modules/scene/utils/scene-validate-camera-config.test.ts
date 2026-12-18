import { SCENE_CAMERA_CONFIGURATION } from "@modules/scene/scene-camera-config.constants"
import { sceneValidateCameraConfiguration } from "@modules/scene/utils/scene-validate-camera-config"
import { describe, expect, it } from "vitest"

describe("sceneValidateCameraConfiguration", () => {
  it("validates orthographic isometric defaults", () => {
    expect(() => sceneValidateCameraConfiguration()).not.toThrow()
    expect(SCENE_CAMERA_CONFIGURATION.mode).toBe("orthographic-isometric")
    expect(SCENE_CAMERA_CONFIGURATION.zoom.default).toBe(2)
  })
})
