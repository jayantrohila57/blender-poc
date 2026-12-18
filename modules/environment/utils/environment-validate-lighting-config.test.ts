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
