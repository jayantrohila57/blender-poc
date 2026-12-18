import { worldDeriveBoundaryColliderLayout } from "@modules/world/utils/world-derive-boundary-collider-layout"
import { worldDerivePlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import { WORLD_LAYOUT } from "@modules/world/world.constants"
import { describe, expect, it } from "vitest"

describe("worldDeriveBoundaryColliderLayout", () => {
  const layout = worldDeriveBoundaryColliderLayout()
  const bounds = worldDerivePlayableTileBounds()
  const tileSize = WORLD_LAYOUT.tileSizeMeters

  it("defines optional ground and four perimeter walls", () => {
    expect(layout.ground.position[1]).toBeLessThan(0)
    expect(layout.walls).toHaveLength(4)
  })

  it("aligns walls with playable tile outer footprint", () => {
    const minOuterX = bounds.minTileX * tileSize
    const maxOuterX = (bounds.maxTileX + 1) * tileSize
    const minOuterZ = bounds.minTileZ * tileSize
    const maxOuterZ = (bounds.maxTileZ + 1) * tileSize

    const west = layout.walls.find((wall) => wall.position[0] < 0)
    const east = layout.walls.find((wall) => wall.position[0] > 0)
    const south = layout.walls.find((wall) => wall.position[2] < 0)
    const north = layout.walls.find((wall) => wall.position[2] > 0)

    expect(west?.position[0]).toBeLessThan(minOuterX)
    expect(east?.position[0]).toBeGreaterThan(maxOuterX)
    expect(south?.position[2]).toBeLessThan(minOuterZ)
    expect(north?.position[2]).toBeGreaterThan(maxOuterZ)
  })

  it("sizes fallback ground to the playable tile footprint span", () => {
    const spanX = (bounds.maxTileX - bounds.minTileX + 1) * tileSize
    expect(layout.ground.args[0]).toBe(spanX / 2)
  })
})
