import { gameplayOnPlayerRespawnIdle } from "@modules/gameplay/utils/gameplay-death"
import { gameplayTryConsumeEnergyForAction } from "@modules/gameplay/utils/gameplay-player-attributes-api"
import type { PlayerStore } from "@modules/player/stores/player-store"

let lastMotionPhase: PlayerStore["motion"]["phase"] | null = null

export function gameplayObserveMotionTransitions(
  motion: PlayerStore["motion"]
): boolean {
  if (lastMotionPhase === "respawning" && motion.phase === "idle") {
    gameplayOnPlayerRespawnIdle()
  }
  if (motion.phase === "jumping" && lastMotionPhase !== "jumping") {
    gameplayTryConsumeEnergyForAction("jump")
  }
  lastMotionPhase = motion.phase
  return motion.phase === "respawning"
}

export function gameplayResetMotionProbe(): void {
  lastMotionPhase = null
}
