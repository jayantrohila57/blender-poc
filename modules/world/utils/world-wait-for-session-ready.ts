import {
  worldPeekGameSession,
  worldPeekGameSessionAttachCount,
} from "@modules/world/utils/world-game-session"
import { worldIsSessionGameplayBlocked } from "@modules/world/utils/world-session-lifecycle"

async function worldWaitForSessionCondition(
  isStale: () => boolean,
  timeoutMs: number,
  condition: () => boolean
): Promise<boolean> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (isStale()) return false
    if (condition()) return true
    await new Promise((resolve) => {
      window.setTimeout(resolve, 50)
    })
  }
  return false
}

/** Canvas mounted and a session exists (required before atomic replacement). */
export function worldWaitForAttachedSession(
  isStale: () => boolean,
  timeoutMs = 20_000
): Promise<boolean> {
  return worldWaitForSessionCondition(
    isStale,
    timeoutMs,
    () =>
      worldPeekGameSessionAttachCount() > 0 && worldPeekGameSession() !== null
  )
}

/** Session lifecycle reached `ready` (physics spawned). */
export function worldWaitForSessionReady(
  isStale: () => boolean,
  timeoutMs = 20_000
): Promise<boolean> {
  return worldWaitForSessionCondition(
    isStale,
    timeoutMs,
    () =>
      worldPeekGameSessionAttachCount() > 0 &&
      worldPeekGameSession() !== null &&
      !worldIsSessionGameplayBlocked()
  )
}
