import { SCENE_RENDERING_CONFIGURATION } from "@modules/scene/scene-rendering.constants"
import { sceneValidateRenderingConfiguration } from "@modules/scene/utils/scene-validate-rendering-config"
import { describe, expect, it } from "vitest"

describe("sceneValidateRenderingConfiguration", () => {
  it("keeps expensive effects disabled by default", () => {
    expect(() => sceneValidateRenderingConfiguration()).not.toThrow()
    expect(SCENE_RENDERING_CONFIGURATION.depthOfField.enabled).toBe(false)
    expect(SCENE_RENDERING_CONFIGURATION.bloom.enabled).toBe(false)
    expect(SCENE_RENDERING_CONFIGURATION.ambientOcclusion.enabled).toBe(false)
    expect(SCENE_RENDERING_CONFIGURATION.toneMapping.enabled).toBe(false)
  })

  it("defines DOF playable sharp radius from world layout", () => {
    expect(
      SCENE_RENDERING_CONFIGURATION.depthOfField.playableSharpRadiusMeters
    ).toBeGreaterThan(10)
  })
})
