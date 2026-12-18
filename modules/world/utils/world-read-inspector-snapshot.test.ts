import { worldReadInspectorSnapshot } from "@modules/world/utils/world-read-inspector-snapshot"
import { WORLD_LAYOUT } from "@modules/world/world.constants"
import { describe, expect, it } from "vitest"

describe("worldReadInspectorSnapshot", () => {
  it("reflects WORLD_LAYOUT and derived tile count", () => {
    const snapshot = worldReadInspectorSnapshot()
    expect(snapshot.widthMeters).toBe(WORLD_LAYOUT.widthMeters)
    expect(snapshot.depthMeters).toBe(WORLD_LAYOUT.depthMeters)
    expect(snapshot.tileSizeMeters).toBe(WORLD_LAYOUT.tileSizeMeters)
    expect(snapshot.gridVisible).toBe(WORLD_LAYOUT.gridVisible)
    expect(snapshot.tileCount).toBeGreaterThan(0)
  })
})