import { sceneResolveViewFrustumHeightMeters } from "@modules/scene/utils/scene-resolve-view-frustum-height"
import { describe, expect, it } from "vitest"

describe("sceneResolveViewFrustumHeightMeters", () => {
  it("divides base frustum by zoom with a minimum clamp", () => {
    expect(sceneResolveViewFrustumHeightMeters(2, 40)).toBe(20)
    expect(sceneResolveViewFrustumHeightMeters(0, 10)).toBeGreaterThan(1e6)
  })
})