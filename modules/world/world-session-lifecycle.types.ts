export type WorldSessionLifecyclePhase =
  | "unavailable"
  | "initializing"
  | "ready"
  | "loading"
  | "resetting"
  | "error"

export type WorldSessionLifecycleSnapshot = {
  phase: WorldSessionLifecyclePhase
  errorMessage: string | null
  sessionGeneration: number | null
  blockedReason: string | null
}