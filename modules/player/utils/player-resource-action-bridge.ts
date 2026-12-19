import type {
  PlayerResourceActionHandler,
  PlayerResourceActionId,
} from "@modules/player/player-resource-action.types"

let handler: PlayerResourceActionHandler | null = null

export function playerRegisterResourceActionHandler(
  next: PlayerResourceActionHandler | null
): void {
  handler = next
}

/** Affordability + consumption when an action successfully starts (no-op without handler). */
export function playerTryCommitResourceAction(
  actionId: PlayerResourceActionId
): boolean {
  if (!handler) return true
  if (!handler.canStart(actionId)) return false
  return handler.commitOnStart(actionId)
}
