import type { WorldGameSession } from "@modules/world/world-voxel.types"

let activeGameSession: WorldGameSession | null = null

export function worldPeekGameSession(): WorldGameSession | null {
  return activeGameSession
}

export function worldSetActiveGameSession(
  session: WorldGameSession | null
): void {
  activeGameSession = session
}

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
