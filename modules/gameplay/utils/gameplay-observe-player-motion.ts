import { gameplayOnPlayerRespawnIdle } from "@modules/gameplay/utils/gameplay-death"
import type { PlayerStore } from "@modules/player/stores/player-store"

export function gameplayObserveMotionTransitions(
  motion: PlayerStore["motion"]
): boolean {
  // An explicit recovery request can resolve directly to idle in one physics step.
  // The gameplay death latch ensures normal idle frames are no-ops.
  if (motion.phase === "idle") gameplayOnPlayerRespawnIdle()
  return motion.phase === "respawning"
}

export function gameplayResetMotionProbe(): void {}
