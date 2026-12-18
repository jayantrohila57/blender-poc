import { worldPeekGameSession } from "@modules/world/utils/world-game-session"
import { worldInvalidateInspectorSnapshotCache } from "@modules/world/utils/world-read-inspector-snapshot"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

type WorldInspectorSnapshotListener = () => void

const listeners = new Set<WorldInspectorSnapshotListener>()

let volumeUnsubscribe: (() => void) | null = null
let subscribedSession: WorldGameSession | null = null
let inspectorSnapshotRevision = 0

function worldSyncInspectorVolumeSubscription(): void {
  const session = worldPeekGameSession()
  if (session === subscribedSession) {
    return
  }

  volumeUnsubscribe?.()
  volumeUnsubscribe = null
  subscribedSession = session

  if (!session) {
    return
  }

  volumeUnsubscribe = session.volume.subscribe(() => {
    worldNotifyInspectorSnapshotChanged()
  })
}

export function worldNotifyInspectorSnapshotChanged(): void {
  worldSyncInspectorVolumeSubscription()
  worldInvalidateInspectorSnapshotCache()
  inspectorSnapshotRevision += 1
  for (const listener of listeners) {
    listener()
  }
}

export function worldPeekInspectorSnapshotRevision(): number {
  return inspectorSnapshotRevision
}

export function worldSubscribeInspectorSnapshot(
  listener: WorldInspectorSnapshotListener
): () => void {
  listeners.add(listener)
  worldSyncInspectorVolumeSubscription()
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      volumeUnsubscribe?.()
      volumeUnsubscribe = null
      subscribedSession = null
    }
  }
}

/** @internal Test isolation */
export function worldResetInspectorSnapshotSubscriptionForTests(): void {
  listeners.clear()
  volumeUnsubscribe?.()
  volumeUnsubscribe = null
  subscribedSession = null
  inspectorSnapshotRevision = 0
}
