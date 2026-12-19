import { gameplayHandleInteractAt } from "@modules/gameplay/utils/gameplay-interact"
import { interactionsTryPushCrate } from "@modules/interactions/utils/interactions-push-crate"
import {
  interactionsTryPlaceBlock,
  interactionsTryRemoveBlock,
  interactionsTryUseBlock,
} from "@modules/interactions/utils/interactions-volume-mutations"
import type { PlayerFrame } from "@modules/player/player.types"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import { VOXEL_BLOCK } from "@modules/voxel"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

export function interactionsHandleKey(
  session: WorldGameSession,
  frame: PlayerFrame,
  direction: PlayerInputDirection,
  caps: ReadonlySet<string>,
  code: string
): void {
  if (caps.has("interaction-use")) {
    const use = interactionsTryUseBlock(session, frame, direction)
    if (use.ok) gameplayHandleInteractAt(session, frame, direction, use.detail)
  }
  if (caps.has("interaction-place") && code === "KeyF") {
    interactionsTryPlaceBlock(session, frame, direction, VOXEL_BLOCK.WOOD)
  }
  if (caps.has("interaction-break") && code === "KeyE") {
    const broke = interactionsTryRemoveBlock(session, frame, direction)
    if (!broke.ok && caps.has("interaction-push")) {
      interactionsTryPushCrate(session, frame, direction)
    }
  }
}
