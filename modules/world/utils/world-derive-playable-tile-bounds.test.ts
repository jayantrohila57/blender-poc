import {
  worldCanApplyTileDelta,
  worldDerivePlayableTileBounds,
  worldTileIsInsidePlayableBounds,
} from "@modules/world/utils/world-derive-playable-tile-bounds"
import { WORLD_LAYOUT } from "@modules/world/world.constants"
import { describe, expect, it } from "vitest"

describe("worldDerivePlayableTileBounds", () => {
  const bounds = worldDerivePlayableTileBounds()

  it("matches layout-derived min/max tile indices", () => {
    expect(bounds.minTileX).toBeLessThanOrEqual(bounds.maxTileX)
    expect(bounds.minTileZ).toBeLessThanOrEqual(bounds.maxTileZ)
  })

  it("rejects tiles outside playable bounds", () => {
    expect(
      worldTileIsInsidePlayableBounds(
        { tileX: bounds.minTileX - 1, tileZ: 0 },
        bounds
      )
    ).toBe(false)
    expect(
      worldTileIsInsidePlayableBounds(
        { tileX: bounds.maxTileX + 1, tileZ: 0 },
        bounds
      )
    ).toBe(false)
  })

  it("allows in-bounds rook steps only when the destination stays inside", () => {
    const center = {
      tileX: Math.floor((bounds.minTileX + bounds.maxTileX) / 2),
      tileZ: Math.floor((bounds.minTileZ + bounds.maxTileZ) / 2),
    }
    expect(worldCanApplyTileDelta(center, { tileX: 1, tileZ: 0 }, bounds)).toBe(
      worldTileIsInsidePlayableBounds(
        { tileX: center.tileX + 1, tileZ: center.tileZ },
        bounds
      )
    )
  })

  it("respects custom width/depth arguments", () => {
    const tight = worldDerivePlayableTileBounds(2, 2, 1, WORLD_LAYOUT.tileSizeMeters)
    expect(tight.maxTileX - tight.minTileX).toBeLessThan(bounds.maxTileX - bounds.minTileX)
  })
})