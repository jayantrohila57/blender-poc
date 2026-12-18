import { worldAcquireRollValidationContext } from "@modules/world/utils/world-acquire-roll-validation-context"
import { worldResetRollValidationContextCacheForTests } from "@modules/world/utils/world-acquire-roll-validation-context"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { afterEach, describe, expect, it } from "vitest"

describe("worldAcquireRollValidationContext", () => {
  afterEach(() => {
    worldResetRollValidationContextCacheForTests()
  })

  it("reuses the lookup until revision changes", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    const first = worldAcquireRollValidationContext(session)
    const second = worldAcquireRollValidationContext(session)
    expect(second).toBe(first)

    session.volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 0 }, "stone")
    const third = worldAcquireRollValidationContext(session)
    expect(third).not.toBe(first)
    expect(third.revision).toBeGreaterThan(first.revision)
  })
})