import type {
  WorldSessionLifecyclePhase,
  WorldSessionLifecycleSnapshot,
} from "@modules/world/world-session-lifecycle.types"

type LifecycleListener = () => void

let lifecycle: WorldSessionLifecycleSnapshot = {
  phase: "unavailable",
  errorMessage: null,
  sessionGeneration: null,
  blockedReason: null,
}

const listeners = new Set<LifecycleListener>()

function notifyLifecycle(): void {
  for (const listener of listeners) {
    listener()
  }
}

function setLifecycle(next: WorldSessionLifecycleSnapshot): void {
  lifecycle = next
  notifyLifecycle()
}

export function worldPeekSessionLifecycle(): WorldSessionLifecycleSnapshot {
  return lifecycle
}

export function worldSubscribeSessionLifecycle(
  listener: LifecycleListener
): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function worldIsSessionGameplayBlocked(): boolean {
  const { phase } = lifecycle
  if (phase === "ready" || phase === "unavailable") {
    return false
  }
  return true
}

export function worldSessionLifecycleOnCanvasAttach(
  sessionGeneration: number
): void {
  setLifecycle({
    phase: "initializing",
    errorMessage: null,
    sessionGeneration,
    blockedReason: "Session initializing",
  })
}

export function worldSessionLifecycleOnCanvasDetach(): void {
  setLifecycle({
    phase: "unavailable",
    errorMessage: null,
    sessionGeneration: null,
    blockedReason: "No active canvas session",
  })
}

export function worldSessionLifecycleEnterPhase(
  phase: WorldSessionLifecyclePhase,
  options: {
    sessionGeneration?: number | null
    errorMessage?: string | null
    blockedReason?: string | null
  } = {}
): void {
  setLifecycle({
    phase,
    errorMessage: options.errorMessage ?? null,
    sessionGeneration:
      options.sessionGeneration ?? lifecycle.sessionGeneration,
    blockedReason: options.blockedReason ?? null,
  })
}

export function worldSessionLifecycleMarkReady(sessionGeneration: number): void {
  setLifecycle({
    phase: "ready",
    errorMessage: null,
    sessionGeneration,
    blockedReason: null,
  })
}

export function worldSessionLifecycleMarkError(message: string): void {
  setLifecycle({
    phase: "error",
    errorMessage: message,
    sessionGeneration: lifecycle.sessionGeneration,
    blockedReason: message,
  })
}

/** @internal Test isolation */
export function worldResetSessionLifecycleForTests(): void {
  lifecycle = {
    phase: "unavailable",
    errorMessage: null,
    sessionGeneration: null,
    blockedReason: null,
  }
  listeners.clear()
}