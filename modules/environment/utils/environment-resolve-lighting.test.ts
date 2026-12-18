import { ENVIRONMENT_DAYTIME_DEFAULT } from "@modules/environment/environment-daytime-default.constants"
import { environmentResolveActiveTokens } from "@modules/environment/utils/environment-compose-profile"
import { environmentResolveLighting } from "@modules/environment/utils/environment-resolve-lighting"
import { describe, expect, it } from "vitest"

describe("environmentResolveLighting", () => {
  it("combines colour tokens with directional rig defaults", () => {
    const tokens = environmentResolveActiveTokens()
    const lighting = environmentResolveLighting(tokens)
    expect(lighting.ambient.color).toBe(tokens.ambientLight)
    expect(lighting.directional.position).toEqual([12, 18, 8])
    expect(lighting.directional.castShadow).toBe(false)
    expect(lighting.fog.enabled).toBe(
      Number.parseFloat(ENVIRONMENT_DAYTIME_DEFAULT.tokens.fogDensity) > 0
    )
  })
})
