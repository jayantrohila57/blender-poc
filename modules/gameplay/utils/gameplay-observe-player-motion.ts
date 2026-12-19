import { gameplayOnPlayerRespawnIdle } from "@modules/gameplay/utils/gameplay-death"
import type { PlayerStore } from "@modules/player/stores/player-store"

let lastMotionPhase: PlayerStore["motion"]["phase"] | null = null

export function gameplayObserveMotionTransitions(
  motion: PlayerStore["motion"]
): boolean {
  if (lastMotionPhase === "respawning" && motion.phase === "idle") {
    gameplayOnPlayerRespawnIdle()
  }
  lastMotionPhase = motion.phase
  return motion.phase === "respawning"
}

export function gameplayResetMotionProbe(): void {
  lastMotionPhase = null
}
