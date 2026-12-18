import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { worldSessionHasRenderableVoxels } from "@modules/world/utils/world-session-rendering"
import { describe, expect, it } from "vitest"

describe("worldSessionHasRenderableVoxels", () => {
  it("is false before seeding", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    expect(worldSessionHasRenderableVoxels(session)).toBe(false)
  })

  it("is true for a seeded floor session", () => {
    const session = worldCreateIsolatedGameSession()
    expect(worldSessionHasRenderableVoxels(session)).toBe(true)
  })
})
