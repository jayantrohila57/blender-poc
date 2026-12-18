import { worldDeriveBoundaryColliderLayout } from "@modules/world/utils/world-derive-boundary-collider-layout"
import { WORLD_LAYOUT } from "@modules/world/world.constants"
import { describe, expect, it } from "vitest"

describe("worldDeriveBoundaryColliderLayout", () => {
  const layout = worldDeriveBoundaryColliderLayout()

  it("defines ground and four perimeter walls", () => {
    expect(layout.ground.position[1]).toBeLessThan(0)
    expect(layout.walls).toHaveLength(4)
  })

  it("places walls outside playable half extents", () => {
    const halfWidth = WORLD_LAYOUT.widthMeters / 2
    const xs = layout.walls.map((wall) => wall.position[0])
    expect(Math.max(...xs.map(Math.abs))).toBeGreaterThan(halfWidth * 0.5)
  })
})