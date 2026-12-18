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

  it("rejects invalid tone mapping, DOF, bloom, AO, and pixel ratio", () => {
    expect(() =>
      sceneValidateRenderingConfiguration({
        ...SCENE_RENDERING_CONFIGURATION,
        toneMapping: { ...SCENE_RENDERING_CONFIGURATION.toneMapping, exposure: 0 },
      })
    ).toThrow(/exposure/)
    expect(() =>
      sceneValidateRenderingConfiguration({
        ...SCENE_RENDERING_CONFIGURATION,
        depthOfField: {
          ...SCENE_RENDERING_CONFIGURATION.depthOfField,
          focalLengthMm: 0,
        },
      })
    ).toThrow(/Depth of field lens/)
    expect(() =>
      sceneValidateRenderingConfiguration({
        ...SCENE_RENDERING_CONFIGURATION,
        depthOfField: {
          ...SCENE_RENDERING_CONFIGURATION.depthOfField,
          playableSharpRadiusMeters: 0,
        },
      })
    ).toThrow(/playableSharpRadiusMeters/)
    expect(() =>
      sceneValidateRenderingConfiguration({
        ...SCENE_RENDERING_CONFIGURATION,
        bloom: { ...SCENE_RENDERING_CONFIGURATION.bloom, intensity: -1 },
      })
    ).toThrow(/Bloom/)
    expect(() =>
      sceneValidateRenderingConfiguration({
        ...SCENE_RENDERING_CONFIGURATION,
        ambientOcclusion: {
          ...SCENE_RENDERING_CONFIGURATION.ambientOcclusion,
          intensity: -0.1,
        },
      })
    ).toThrow(/Ambient occlusion/)
    expect(() =>
      sceneValidateRenderingConfiguration({
        ...SCENE_RENDERING_CONFIGURATION,
        pixelRatioCap: 0,
      })
    ).toThrow(/pixelRatioCap/)
  })

  it("defines DOF playable sharp radius from world layout", () => {
    expect(
      SCENE_RENDERING_CONFIGURATION.depthOfField.playableSharpRadiusMeters
    ).toBeGreaterThan(10)
  })
})
