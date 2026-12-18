import { ENVIRONMENT_DAYTIME_DEFAULT } from "@modules/environment/environment-daytime-default.constants"
import { ENVIRONMENT_GAME_CSS_VAR } from "@modules/environment/environment-game-css.constants"
import { environmentApplyGameCssVars } from "@modules/environment/utils/environment-apply-game-css-vars"
import { environmentReadGameTokensFromDocument } from "@modules/environment/utils/environment-read-game-tokens"
import { environmentGetProfileDefinition } from "@modules/environment/utils/environment-compose-profile"
import * as threeColor from "@workspace/three/utils/three-resolve-css-color"
import { describe, expect, it, vi } from "vitest"

// @vitest-environment happy-dom

describe("environmentReadGameTokensFromDocument", () => {
  it("falls back to daytime defaults without a document override", () => {
    const tokens = environmentReadGameTokensFromDocument()
    expect(tokens.ambientLightIntensity).toBeCloseTo(
      Number.parseFloat(ENVIRONMENT_DAYTIME_DEFAULT.tokens.ambientLightIntensity)
    )
  })

  it("uses numeric fallback when a CSS variable is not parseable", () => {
    document.documentElement.style.setProperty(
      ENVIRONMENT_GAME_CSS_VAR.fogDensity,
      "not-a-number"
    )
    const tokens = environmentReadGameTokensFromDocument()
    expect(tokens.fogDensity).toBeCloseTo(
      Number.parseFloat(ENVIRONMENT_DAYTIME_DEFAULT.tokens.fogDensity)
    )
  })

  it("uses fallbacks for empty vars and transparent resolved colours", () => {
    document.documentElement.style.setProperty(
      ENVIRONMENT_GAME_CSS_VAR.ambientLightIntensity,
      "   "
    )
    vi.spyOn(threeColor, "threeResolveCssColorVariable").mockReturnValue(
      "transparent"
    )
    const tokens = environmentReadGameTokensFromDocument()
    expect(tokens.ambientLightIntensity).toBeCloseTo(
      Number.parseFloat(ENVIRONMENT_DAYTIME_DEFAULT.tokens.ambientLightIntensity)
    )
    expect(tokens.canvasBackground).toBe(
      ENVIRONMENT_DAYTIME_DEFAULT.tokens.canvasBackground
    )
    vi.restoreAllMocks()
  })

  it("reads numeric and colour vars from the document", () => {
    environmentApplyGameCssVars(document.documentElement, {
      [ENVIRONMENT_GAME_CSS_VAR.fogDensity]: "0.12",
      [ENVIRONMENT_GAME_CSS_VAR.grid]: "#112233",
    })
    vi.spyOn(threeColor, "threeResolveCssColorVariable").mockReturnValue("#445566")
    const tokens = environmentReadGameTokensFromDocument()
    expect(tokens.fogDensity).toBeCloseTo(0.12)
    expect(tokens.grid.toLowerCase()).toContain("445566")
    vi.restoreAllMocks()
  })

  it("returns fallback hex when document is unavailable", () => {
    const previous = globalThis.document
    // @ts-expect-error simulate SSR
    delete globalThis.document
    try {
      const tokens = environmentReadGameTokensFromDocument()
      expect(tokens.fog).toBe(ENVIRONMENT_DAYTIME_DEFAULT.tokens.fog)
    } finally {
      globalThis.document = previous
    }
  })
})

describe("environmentGetProfileDefinition", () => {
  it("returns the daytime default profile", () => {
    expect(environmentGetProfileDefinition("daytime-default").id).toBe(
      "daytime-default"
    )
  })
})