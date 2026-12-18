import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import { worldQueryTileRestingBodyClearance } from "@modules/world/utils/world-query-tile-clearance"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { describe, expect, it } from "vitest"

describe("worldQueryTileRestingBodyClearance", () => {
  it("is true for an empty body cell on the seeded floor", () => {
    const context = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    expect(worldQueryTileRestingBodyClearance(context, { tileX: 0, tileZ: 0 })).toBe(
      true
    )
  })

  it("is false when the body or headroom cell collides", () => {
    const session = worldCreateIsolatedGameSession()
    session.volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 0 }, "stone")
    let context = worldCreateRollValidationContext(session.createSnapshot())
    expect(worldQueryTileRestingBodyClearance(context, { tileX: 0, tileZ: 0 })).toBe(
      false
    )

    session.volume.removeBlock({ cellX: 0, cellY: 0, cellZ: 0 })
    session.volume.placeBlock({ cellX: 0, cellY: 1, cellZ: 0 }, "stone")
    context = worldCreateRollValidationContext(session.createSnapshot())
    expect(worldQueryTileRestingBodyClearance(context, { tileX: 0, tileZ: 0 })).toBe(
      false
    )
  })
})