import {
  worldAcquireActiveRollMutationLock,
  worldIsActiveRollMutationLocked,
  worldReleaseActiveRollMutationLock,
  worldResetActiveRollMutationPolicyForTests,
  worldSubscribeActiveRollMutationUnlock,
} from "@modules/world/utils/world-roll-mutation-policy"
import { afterEach, describe, expect, it, vi } from "vitest"

describe("world roll mutation policy", () => {
  afterEach(() => {
    worldResetActiveRollMutationPolicyForTests()
  })

  it("tracks nested roll locks and notifies on final release", () => {
    const unlocked = vi.fn()
    worldSubscribeActiveRollMutationUnlock(unlocked)

    worldAcquireActiveRollMutationLock()
    worldAcquireActiveRollMutationLock()
    expect(worldIsActiveRollMutationLocked()).toBe(true)

    worldReleaseActiveRollMutationLock()
    expect(unlocked).not.toHaveBeenCalled()

    worldReleaseActiveRollMutationLock()
    expect(worldIsActiveRollMutationLocked()).toBe(false)
    expect(unlocked).toHaveBeenCalledTimes(1)
  })

  it("ignores redundant releases", () => {
    worldReleaseActiveRollMutationLock()
    expect(worldIsActiveRollMutationLocked()).toBe(false)
  })

  it("unsubscribes unlock listeners", () => {
    const unlocked = vi.fn()
    const unsubscribe = worldSubscribeActiveRollMutationUnlock(unlocked)
    unsubscribe()
    worldAcquireActiveRollMutationLock()
    worldReleaseActiveRollMutationLock()
    expect(unlocked).not.toHaveBeenCalled()
  })
})