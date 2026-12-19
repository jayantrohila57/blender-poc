import { gameplayHandleInteractAt } from "@modules/gameplay/utils/gameplay-interact"
import {
  gameplayInteractionWithEnergyCost,
  gameplayPlaceBlockEnergyActionId,
} from "@modules/gameplay/utils/gameplay-interaction-energy"
import { interactionsFacingTile } from "@modules/interactions/utils/interactions-facing-tile"
import { interactionsTryPullCrate } from "@modules/interactions/utils/interactions-pull-crate"
import { interactionsTryPushCrate } from "@modules/interactions/utils/interactions-push-crate"
import {
  interactionsTryPlaceBlock,
  interactionsTryRemoveBlock,
  interactionsTryUseBlock,
} from "@modules/interactions/utils/interactions-volume-mutations"
import type { PlayerFrame } from "@modules/player/player.types"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import { VOXEL_BLOCK } from "@modules/voxel"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldGameSession } from "@modules/world/world-voxel.types"
import { worldEditRedo, worldEditUndo } from "@modules/world-editor"

function interactionsTryEditUndo(
  session: WorldGameSession,
  caps: ReadonlySet<string>,
  code: string,
  shiftKey: boolean,
  modifiers?: Readonly<{ ctrlKey: boolean; metaKey: boolean }>
): boolean {
  if (!caps.has("world-edit-undo") || code !== "KeyZ") return false
  if (!(modifiers?.ctrlKey || modifiers?.metaKey)) return false
  if (shiftKey) worldEditRedo(session)
  else worldEditUndo(session)
  return true
}

function interactionsTryPushOrPullCrate(
  session: WorldGameSession,
  frame: PlayerFrame,
  direction: PlayerInputDirection,
  shiftKey: boolean
): void {
  if (shiftKey) {
    gameplayInteractionWithEnergyCost("pullCrate", () =>
      interactionsTryPullCrate(session, frame, direction)
    )
  } else {
    gameplayInteractionWithEnergyCost("pushCrate", () =>
      interactionsTryPushCrate(session, frame, direction)
    )
  }
}

function interactionsTryBreakOrPush(
  session: WorldGameSession,
  frame: PlayerFrame,
  direction: PlayerInputDirection,
  caps: ReadonlySet<string>,
  shiftKey: boolean
): void {
  const face = interactionsFacingTile(frame.tilePosition, direction)
  const facingCrate =
    session.volume.getBlockId({
      cellX: face.tileX,
      cellY: WORLD_FLOOR_CELL_Y,
      cellZ: face.tileZ,
    }) === VOXEL_BLOCK.CRATE

  if (facingCrate && caps.has("interaction-push")) {
    interactionsTryPushOrPullCrate(session, frame, direction, shiftKey)
    return
  }

  if (caps.has("interaction-break")) {
    const broke = gameplayInteractionWithEnergyCost("breakBlock", () =>
      interactionsTryRemoveBlock(session, frame, direction)
    )
    if (broke.ok) return
  }

  if (caps.has("interaction-push")) {
    interactionsTryPushOrPullCrate(session, frame, direction, shiftKey)
  }
}

export function interactionsHandleKey(
  session: WorldGameSession,
  frame: PlayerFrame,
  direction: PlayerInputDirection,
  caps: ReadonlySet<string>,
  code: string,
  shiftKey: boolean,
  modifiers?: Readonly<{ ctrlKey: boolean; metaKey: boolean }>
): void {
  if (interactionsTryEditUndo(session, caps, code, shiftKey, modifiers)) return
  if (caps.has("interaction-use")) {
    const use = interactionsTryUseBlock(session, frame, direction)
    if (use.ok) gameplayHandleInteractAt(session, frame, direction, use.detail)
  }
  if (caps.has("interaction-place") && code === "KeyF") {
    gameplayInteractionWithEnergyCost(gameplayPlaceBlockEnergyActionId(), () =>
      interactionsTryPlaceBlock(session, frame, direction, VOXEL_BLOCK.WOOD)
    )
  }
  if (
    code === "KeyE" &&
    (caps.has("interaction-break") || caps.has("interaction-push"))
  ) {
    interactionsTryBreakOrPush(session, frame, direction, caps, shiftKey)
  }
}
