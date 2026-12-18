import { ENVIRONMENT_DAYTIME_DEFAULT } from "@modules/environment/environment-daytime-default.constants"
import { environmentResolveActiveTokens } from "@modules/environment/utils/environment-compose-profile"
import { describe, expect, it } from "vitest"

describe("environmentResolveActiveTokens", () => {
  it("returns daytime defaults without reading app theme CSS variables", () => {
    const tokens = environmentResolveActiveTokens()
    expect(tokens.canvasBackground).toBe(
      ENVIRONMENT_DAYTIME_DEFAULT.tokens.canvasBackground
    )
    expect(tokens.grid).toBe(ENVIRONMENT_DAYTIME_DEFAULT.tokens.grid)
    expect(tokens.fogDensity).toBe(0)
  })
})
