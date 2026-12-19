import { interactionsHandleKey } from "@modules/interactions/utils/interactions-handle-key"
import type { PlayerFrame } from "@modules/player/player.types"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

export function interactionsIsEditUndoKey(
  caps: ReadonlySet<string>,
  event: KeyboardEvent
): boolean {
  return (
    caps.has("world-edit-undo") &&
    event.code === "KeyZ" &&
    (event.ctrlKey || event.metaKey)
  )
}

export function interactionsIsGameplayKey(
  event: KeyboardEvent,
  editUndo: boolean
): boolean {
  return event.code === "KeyE" || event.code === "KeyF" || editUndo
}

export function interactionsDispatchKey(
  session: WorldGameSession,
  frame: PlayerFrame,
  caps: ReadonlySet<string>,
  event: KeyboardEvent,
  direction: PlayerInputDirection | null
): void {
  event.preventDefault()
  const editUndo = interactionsIsEditUndoKey(caps, event)
  if (editUndo) {
    interactionsHandleKey(
      session,
      frame,
      direction ?? "up",
      caps,
      event.code,
      event.shiftKey,
      { ctrlKey: event.ctrlKey, metaKey: event.metaKey }
    )
    return
  }
  if (!direction) return
  interactionsHandleKey(
    session,
    frame,
    direction,
    caps,
    event.code,
    event.shiftKey
  )
}
