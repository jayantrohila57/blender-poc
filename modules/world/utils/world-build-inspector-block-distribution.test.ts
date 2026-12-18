import { worldBuildInspectorBlockDistribution } from "@modules/world/utils/world-build-inspector-block-distribution"
import { worldCreateIsolatedGameSession } from "@modules/world/utils/world-game-session"
import { describe, expect, it } from "vitest"

describe("worldBuildInspectorBlockDistribution", () => {
  it("aggregates occupied cells by block id", () => {
    const session = worldCreateIsolatedGameSession({ seedFloor: false })
    session.volume.placeBlock({ cellX: 0, cellY: 0, cellZ: 0 }, "stone")
    session.volume.placeBlock({ cellX: 1, cellY: 0, cellZ: 0 }, "grass")

    expect(worldBuildInspectorBlockDistribution(session.volume)).toEqual([
      { blockId: "grass", count: 1 },
      { blockId: "stone", count: 1 },
    ])
  })
})