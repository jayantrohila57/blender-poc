import {
  playerGrounded,
  usePlayerStore,
} from "@modules/player/stores/player-store"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"

/** Request a forced slide burst (ability dash). Does not mutate pose beyond motion state. */
export function playerTryBeginForcedSlide(
  direction: PlayerInputDirection,
  remainingTiles: number
): boolean {
  if (remainingTiles <= 0) return false
  const frame = usePlayerStore.getState()
  if (!playerGrounded(frame.motion) && frame.motion.phase !== "landing")
    return false
  usePlayerStore.setState({
    motion: { phase: "sliding", direction, remaining: remainingTiles },
  })
  return true
}
