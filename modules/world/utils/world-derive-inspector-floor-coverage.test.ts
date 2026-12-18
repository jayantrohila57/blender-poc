import { worldDeriveInspectorFloorCoverage } from "@modules/world/utils/world-derive-inspector-floor-coverage"
import { worldDerivePlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { describe, expect, it } from "vitest"

describe("worldDeriveInspectorFloorCoverage", () => {
  it("counts floor cells across playable tiles", () => {
    const session = worldCreateIsolatedGameSession()
    const bounds = worldDerivePlayableTileBounds()
    const coverage = worldDeriveInspectorFloorCoverage(session.volume, bounds)

    expect(coverage.playableTileCount).toBe(400)
    expect(coverage.floorOccupiedTileCount).toBe(400)
  })
})