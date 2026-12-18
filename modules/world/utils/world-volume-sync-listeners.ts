export type WorldVolumeSyncListener = () => void

const listeners = new Set<WorldVolumeSyncListener>()

export function worldRegisterVolumeSyncListener(
  listener: WorldVolumeSyncListener
): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function worldNotifyVolumeSyncListeners(): void {
  for (const listener of listeners) {
    listener()
  }
}

/** @internal Test isolation */
export function worldResetVolumeSyncListenersForTests(): void {
  listeners.clear()
}