import { worldCreateRollValidationContext } from "@modules/world/utils/world-create-roll-validation-context"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { describe, expect, it } from "vitest"

describe("worldCreateRollValidationContext", () => {
  it("freezes block reads at the snapshot revision", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    session.volume.placeBlock({ cellX: 0, cellY: -1, cellZ: 0 }, "grass")
    const context = worldCreateRollValidationContext(session.createSnapshot())
    session.volume.removeBlock({ cellX: 0, cellY: -1, cellZ: 0 })

    expect(context.revision).toBe(1)
    expect(context.getBlockId({ cellX: 0, cellY: -1, cellZ: 0 })).toBe("grass")
  })
})