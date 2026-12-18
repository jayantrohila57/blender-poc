const worldRollMutationUnlockListeners = new Set<() => void>()

let worldActiveRollMutationLockCount = 0

export function worldAcquireActiveRollMutationLock(): void {
  worldActiveRollMutationLockCount += 1
}

export function worldReleaseActiveRollMutationLock(): void {
  if (worldActiveRollMutationLockCount <= 0) {
    return
  }
  worldActiveRollMutationLockCount -= 1
  if (worldActiveRollMutationLockCount === 0) {
    for (const listener of worldRollMutationUnlockListeners) {
      listener()
    }
  }
}

export function worldIsActiveRollMutationLocked(): boolean {
  return worldActiveRollMutationLockCount > 0
}

export function worldSubscribeActiveRollMutationUnlock(
  listener: () => void
): () => void {
  worldRollMutationUnlockListeners.add(listener)
  return () => {
    worldRollMutationUnlockListeners.delete(listener)
  }
}

/** @internal Test isolation */
export function worldResetActiveRollMutationPolicyForTests(): void {
  worldActiveRollMutationLockCount = 0
  worldRollMutationUnlockListeners.clear()
}