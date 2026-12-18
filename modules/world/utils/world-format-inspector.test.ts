import {
  worldFormatBlockDistributionSummary,
  worldFormatFloorCoverage,
  worldFormatGridVisibility,
  worldFormatMeters,
  worldFormatSessionStatus,
  worldFormatSpawnRejectReasons,
  worldFormatSpawnTile,
  worldFormatTileBounds,
  worldFormatTileCount,
} from "@modules/world/utils/world-format-inspector"
import { describe, expect, it } from "vitest"

describe("world format helpers", () => {
  it("formats meters and tile counts", () => {
    expect(worldFormatMeters(12.345)).toBe("12.35 m")
    expect(worldFormatTileCount(42)).toBe("42")
  })

  it("formats grid visibility labels", () => {
    expect(worldFormatGridVisibility(true)).toBe("Visible")
    expect(worldFormatGridVisibility(false)).toBe("Hidden")
  })

  it("formats session, bounds, spawn, coverage, and blocks", () => {
    expect(worldFormatSessionStatus("active")).toBe("Active")
    expect(
      worldFormatTileBounds({
        minTileX: -9,
        maxTileX: 9,
        minTileZ: -9,
        maxTileZ: 9,
      })
    ).toBe("X -9…9, Z -9…9")
    expect(worldFormatSpawnTile({ tileX: 0, tileZ: 0 })).toBe("(0, 0)")
    expect(worldFormatSpawnRejectReasons([])).toBe("—")
    expect(worldFormatSpawnRejectReasons(["missing-support"])).toBe(
      "missing-support"
    )
    expect(
      worldFormatFloorCoverage({
        playableTileCount: 400,
        floorOccupiedTileCount: 400,
      })
    ).toBe("400 / 400 tiles")
    expect(
      worldFormatBlockDistributionSummary([{ blockId: "grass", count: 10 }])
    ).toBe("grass: 10")
    expect(worldFormatBlockDistributionSummary([])).toBe("—")
  })
})