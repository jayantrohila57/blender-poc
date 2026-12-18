import { ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT } from "@modules/environment/environment-lighting-default.constants"
import { environmentValidateLightingConfiguration } from "@modules/environment/utils/environment-validate-lighting-config"
import { describe, expect, it } from "vitest"

describe("environmentValidateLightingConfiguration", () => {
  it("accepts daytime defaults", () => {
    expect(() =>
      environmentValidateLightingConfiguration(
        ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT
      )
    ).not.toThrow()
  })

  it("rejects invalid shadow camera size and non-finite position", () => {
    expect(() =>
      environmentValidateLightingConfiguration({
        ...ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT,
        directional: {
          ...ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT.directional,
          shadowCameraSize: 0,
        },
      })
    ).toThrow(/shadowCameraSize/)
    expect(() =>
      environmentValidateLightingConfiguration({
        ...ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT,
        directional: {
          ...ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT.directional,
          position: [Number.NaN, 18, 8],
        },
      })
    ).toThrow(/position must be finite/)
  })

  it("rejects invalid shadow settings", () => {
    expect(() =>
      environmentValidateLightingConfiguration({
        ...ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT,
        directional: {
          ...ENVIRONMENT_LIGHTING_DAYTIME_DEFAULT.directional,
          shadowMapSize: 64,
        },
      })
    ).toThrow(/shadowMapSize/)
  })
})
