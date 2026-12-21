import {
  worldPeekGameSession,
  worldPeekGameSessionAttachCount,
} from "@modules/world/utils/world-game-session"
import { worldIsSessionGameplayBlocked } from "@modules/world/utils/world-session-lifecycle"

export async function worldWaitForSessionReady(
  isStale: () => boolean,
  timeoutMs = 20_000
): Promise<boolean> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (isStale()) return false
    if (
      worldPeekGameSessionAttachCount() > 0 &&
      worldPeekGameSession() &&
      !worldIsSessionGameplayBlocked()
    ) {
      return true
    }
    await new Promise((resolve) => {
      window.setTimeout(resolve, 50)
    })
  }
  return false
}
