import type { WorldGameSession } from "@modules/world/world-voxel.types"

export type WorldSessionBeforeReplaceListener = () => void
export type WorldSessionAfterReplaceListener = (
  session: WorldGameSession
) => void

const beforeReplaceListeners = new Set<WorldSessionBeforeReplaceListener>()
const afterReplaceListeners = new Set<WorldSessionAfterReplaceListener>()

export function worldRegisterSessionBeforeReplace(
  listener: WorldSessionBeforeReplaceListener
): () => void {
  beforeReplaceListeners.add(listener)
  return () => {
    beforeReplaceListeners.delete(listener)
  }
}

export function worldRegisterSessionAfterReplace(
  listener: WorldSessionAfterReplaceListener
): () => void {
  afterReplaceListeners.add(listener)
  return () => {
    afterReplaceListeners.delete(listener)
  }
}

export function worldInvokeSessionBeforeReplaceHooks(): void {
  for (const listener of beforeReplaceListeners) {
    listener()
  }
}

export function worldInvokeSessionAfterReplaceHooks(
  session: WorldGameSession
): void {
  for (const listener of afterReplaceListeners) {
    listener(session)
  }
}

/** @internal Test isolation */
export function worldResetSessionReplacementHooksForTests(): void {
  beforeReplaceListeners.clear()
  afterReplaceListeners.clear()
}