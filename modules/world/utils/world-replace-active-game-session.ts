import type { WorldGameSession } from "@modules/world/world-voxel.types"

const activeSessionListeners = new Set<
  (session: WorldGameSession | null) => void
>()

export function worldSubscribeActiveGameSession(
  listener: (session: WorldGameSession | null) => void
): () => void {
  activeSessionListeners.add(listener)
  return () => {
    activeSessionListeners.delete(listener)
  }
}

export function worldNotifyActiveGameSessionChanged(
  session: WorldGameSession | null
): void {
  for (const listener of activeSessionListeners) {
    listener(session)
  }
}

/** @internal Test isolation */
export function worldResetActiveGameSessionListenersForTests(): void {
  activeSessionListeners.clear()
}