import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import {
  worldQueryColumnSupportTopYMeters,
  worldQueryTileHasSupport,
  worldQueryTileSupportTopYMeters,
} from "@modules/world/utils/world-query-tile-support"
import { describe, expect, it } from "vitest"

describe("worldQueryTileSupportTopYMeters", () => {
  it("reports the floor top at y = 0 for seeded grass", () => {
    const session = worldCreateIsolatedGameSession()
    const context = worldCreateRollValidationContext(session.createSnapshot())
    expect(
      worldQueryTileSupportTopYMeters(context, { tileX: 0, tileZ: 0 })
    ).toBe(0)
  })

  it("exposes column and boolean helpers", () => {
    const session = worldCreateIsolatedGameSession()
    const context = worldCreateRollValidationContext(session.createSnapshot())
    expect(worldQueryColumnSupportTopYMeters(context, 0, 0)).toBe(0)
    expect(worldQueryTileHasSupport(context, { tileX: 0, tileZ: 0 })).toBe(true)
    session.volume.removeBlock({ cellX: 3, cellY: -1, cellZ: 2 })
    context
    const missing = worldCreateRollValidationContext(session.createSnapshot())
    expect(worldQueryTileHasSupport(missing, { tileX: 3, tileZ: 2 })).toBe(
      false
    )
  })

  it("returns null when the floor column is missing", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.removeBlock({ cellX: 2, cellY: -1, cellZ: 3 })
    const context = worldCreateRollValidationContext(session.createSnapshot())
    expect(
      worldQueryTileSupportTopYMeters(context, { tileX: 2, tileZ: 3 })
    ).toBeNull()
  })
})
