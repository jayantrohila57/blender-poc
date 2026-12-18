import {
  worldDisposeGameSessionForTests,
  worldInitGameSession,
} from "@modules/world/utils/world-game-session"
import {
  worldNotifyInspectorSnapshotChanged,
  worldPeekInspectorSnapshotRevision,
  worldResetInspectorSnapshotSubscriptionForTests,
  worldSubscribeInspectorSnapshot,
} from "@modules/world/utils/world-inspector-snapshot-subscribe"
import { afterEach, describe, expect, it, vi } from "vitest"

describe("worldSubscribeInspectorSnapshot", () => {
  afterEach(() => {
    worldDisposeGameSessionForTests()
    worldResetInspectorSnapshotSubscriptionForTests()
  })

  it("notifies when session attaches and volume revision changes", () => {
    const listener = vi.fn()
    const unsubscribe = worldSubscribeInspectorSnapshot(listener)

    worldNotifyInspectorSnapshotChanged()

    const revisionBefore = worldPeekInspectorSnapshotRevision()
    const session = worldInitGameSession()
    expect(worldPeekInspectorSnapshotRevision()).toBeGreaterThan(revisionBefore)
    expect(listener).toHaveBeenCalled()

    listener.mockClear()
    session.volume.placeBlock({ cellX: 0, cellY: 1, cellZ: 0 }, "stone")
    expect(listener).toHaveBeenCalled()

    listener.mockClear()
    worldNotifyInspectorSnapshotChanged()
    expect(listener).toHaveBeenCalled()

    listener.mockClear()
    unsubscribe()
    session.volume.placeBlock({ cellX: 1, cellY: 2, cellZ: 1 }, "stone")
    expect(listener).not.toHaveBeenCalled()
  })

  it("rebinds volume subscription when the active session instance changes", () => {
    const listener = vi.fn()
    worldSubscribeInspectorSnapshot(listener)
    worldInitGameSession()
    worldDisposeGameSessionForTests()
    worldNotifyInspectorSnapshotChanged()
    worldInitGameSession()
    expect(listener).toHaveBeenCalled()
  })
})