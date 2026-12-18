import { worldDeriveBoundaryColliderCount } from "@modules/world/utils/world-derive-boundary-collider-count"
import { worldDeriveBoundaryColliderLayout } from "@modules/world/utils/world-derive-boundary-collider-layout"
import { describe, expect, it } from "vitest"

describe("worldDeriveBoundaryColliderCount", () => {
  it("matches ground plus wall segments", () => {
    const layout = worldDeriveBoundaryColliderLayout()
    expect(worldDeriveBoundaryColliderCount()).toBe(1 + layout.walls.length)
  })
})