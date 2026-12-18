import * as worldGameSession from "@modules/world/utils/world-game-session"
import {
  worldDetachGameSession,
  worldDisposeGameSessionForTests,
  worldInitGameSession,
} from "@modules/world/utils/world-game-session"
import {
  worldInvalidateInspectorSnapshotCache,
  worldReadInspectorSnapshot,
  worldResetInspectorVolumeMetricsCacheForTests,
} from "@modules/world/utils/world-read-inspector-snapshot"
import { WORLD_LAYOUT } from "@modules/world/world.constants"
import { afterEach, describe, expect, it, vi } from "vitest"

describe("worldReadInspectorSnapshot", () => {
  afterEach(() => {
    worldDisposeGameSessionForTests()
    worldResetInspectorVolumeMetricsCacheForTests()
  })

  it("reflects WORLD_LAYOUT and derived tile count", () => {
    const snapshot = worldReadInspectorSnapshot()
    expect(snapshot.widthMeters).toBe(WORLD_LAYOUT.widthMeters)
    expect(snapshot.depthMeters).toBe(WORLD_LAYOUT.depthMeters)
    expect(snapshot.tileSizeMeters).toBe(WORLD_LAYOUT.tileSizeMeters)
    expect(snapshot.gridVisible).toBe(WORLD_LAYOUT.gridVisible)
    expect(snapshot.tileCount).toBeGreaterThan(0)
    expect(snapshot.sessionStatus).toBe("uninitialized")
    expect(snapshot.voxelRevision).toBeNull()
    expect(snapshot.occupiedCellCount).toBeNull()
    expect(snapshot.blockDistribution).toBeNull()
  })

  it("includes voxel session metrics when initialized", () => {
    worldInitGameSession()
    const snapshot = worldReadInspectorSnapshot()
    expect(snapshot.voxelRevision).toBeGreaterThan(0)
    expect(snapshot.sessionGeneration).toBeGreaterThan(0)
    expect(snapshot.resolvedSpawnTile).toEqual({ tileX: 0, tileZ: 0 })
    expect(snapshot.sessionStatus).toBe("active")
    expect(snapshot.occupiedCellCount).toBe(400)
    expect(snapshot.blockDistribution).toEqual([
      { blockId: "grass", count: 400 },
    ])
    expect(snapshot.floorCoverage?.floorOccupiedTileCount).toBe(400)
    expect(snapshot.boundaryColliderCount).toBeGreaterThan(0)
  })

  it("reuses cached volume metrics until revision changes", () => {
    const session = worldInitGameSession()
    const first = worldReadInspectorSnapshot()
    const second = worldReadInspectorSnapshot()
    expect(second).toBe(first)
    expect(first.occupiedCellCount).toBe(second.occupiedCellCount)
    session.volume.placeBlock({ cellX: 0, cellY: 2, cellZ: 0 }, "stone")
    const third = worldReadInspectorSnapshot()
    expect(third.occupiedCellCount).toBe((first.occupiedCellCount ?? 0) + 1)
  })

  it("reuses cached volume metrics when rebuilding the inspector snapshot", () => {
    worldInitGameSession()
    worldReadInspectorSnapshot()
    worldInvalidateInspectorSnapshotCache()
    worldReadInspectorSnapshot()
    worldInvalidateInspectorSnapshotCache()
    const rebuilt = worldReadInspectorSnapshot()
    expect(rebuilt.occupiedCellCount).toBe(400)
  })

  it("invalidates memoized snapshot when session generation changes", () => {
    const firstSession = worldInitGameSession()
    const first = worldReadInspectorSnapshot()
    worldDetachGameSession()

    worldInitGameSession()
    const second = worldReadInspectorSnapshot()
    expect(second.sessionGeneration).not.toBe(first.sessionGeneration)
    expect(second).not.toBe(first)
    expect(firstSession.getSessionGeneration()).toBe(first.sessionGeneration)
  })

  it("reports detached when canvas refs exist without a session", () => {
    vi.spyOn(worldGameSession, "worldPeekGameSession").mockReturnValue(null)
    vi.spyOn(
      worldGameSession,
      "worldPeekGameSessionAttachCount"
    ).mockReturnValue(1)

    expect(worldReadInspectorSnapshot().sessionStatus).toBe("detached")

    vi.restoreAllMocks()
  })
})
