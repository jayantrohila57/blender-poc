import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import { worldQueryTileTraversalEligible } from "@modules/world/utils/world-query-tile-traversal"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { worldDerivePlayableTileBounds } from "@modules/world/utils/world-derive-playable-tile-bounds"
import { describe, expect, it } from "vitest"

describe("worldQueryTileTraversalEligible", () => {
  it("allows tiles on the seeded floor inside playable bounds", () => {
    const context = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    expect(worldQueryTileTraversalEligible(context, { tileX: 0, tileZ: 0 })).toBe(true)
  })

  it("rejects tiles outside playable bounds", () => {
    const bounds = worldDerivePlayableTileBounds()
    const context = worldCreateRollValidationContext(
      worldCreateIsolatedGameSession().createSnapshot()
    )
    expect(
      worldQueryTileTraversalEligible(context, {
        tileX: bounds.maxTileX + 1,
        tileZ: 0,
      })
    ).toBe(false)
  })
})