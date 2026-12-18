import { worldInitGameSession } from "@modules/world/utils/world-game-session"
import {
  worldResetInspectorSnapshotSubscriptionForTests,
  worldSubscribeInspectorSnapshot,
} from "@modules/world/utils/world-inspector-snapshot-subscribe"
import { afterEach, describe, expect, it, vi } from "vitest"

describe("worldSubscribeInspectorSnapshot unsubscribe without session", () => {
  afterEach(() => {
    worldResetInspectorSnapshotSubscriptionForTests()
  })

  it("cleans up when no volume subscription was attached", () => {
    const unsubscribe = worldSubscribeInspectorSnapshot(vi.fn())
    expect(() => unsubscribe()).not.toThrow()
    expect(() => worldResetInspectorSnapshotSubscriptionForTests()).not.toThrow()
  })

  it("resets an active volume subscription for tests", () => {
    worldSubscribeInspectorSnapshot(vi.fn())
    worldInitGameSession()
    expect(() => worldResetInspectorSnapshotSubscriptionForTests()).not.toThrow()
  })
})