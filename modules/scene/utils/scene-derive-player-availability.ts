import type { WorldSessionLifecyclePhase } from "@modules/world/world-session-lifecycle.types"

export type ScenePlayerAvailability =
  | "ready"
  | "waiting-floor"
  | "waiting-spawn"
  | "unavailable"

export function sceneDerivePlayerAvailability({
  lifecyclePhase,
  spawnResolved,
  floorReady,
}: {
  lifecyclePhase: WorldSessionLifecyclePhase
  spawnResolved: boolean
  floorReady: boolean
}): ScenePlayerAvailability {
  if (lifecyclePhase === "unavailable" || lifecyclePhase === "error") {
    return "unavailable"
  }
  if (!spawnResolved) {
    return "waiting-spawn"
  }
  if (!floorReady) {
    return "waiting-floor"
  }
  return "ready"
}