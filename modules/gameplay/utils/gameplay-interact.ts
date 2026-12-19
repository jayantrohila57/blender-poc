import {
  gameplayApplyDoorState,
  gameplayPeekEntities,
  gameplayToggleSwitch,
} from "@modules/gameplay/utils/gameplay-entity-session"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayFloorBlockAt } from "@modules/gameplay/utils/gameplay-tile-blocks"
import { interactionsFacingTile } from "@modules/interactions/utils/interactions-facing-tile"
import type { PlayerFrame } from "@modules/player/player.types"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import { resourcesAdjust } from "@modules/resources"
import { VOXEL_BLOCK } from "@modules/voxel"
import {
  type WorldGameSession,
  worldAcquireRollValidationContext,
} from "@modules/world"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"

export function gameplayHandleInteractAt(
  session: WorldGameSession,
  frame: PlayerFrame,
  direction: PlayerInputDirection,
  detail: string
): void {
  const tile = interactionsFacingTile(frame.tilePosition, direction)
  const world = worldAcquireRollValidationContext(session)
  const floor = gameplayFloorBlockAt(world, tile)
  gameplayPublish({ kind: "player.tile.enter", tile, detail })

  if (floor === VOXEL_BLOCK.SWITCH) {
    const entity = gameplayPeekEntities().find((entry) =>
      entry.tiles.some((t) => t.tileX === tile.tileX && t.tileZ === tile.tileZ)
    )
    const active = entity ? gameplayToggleSwitch(entity.id) : true
    if (entity?.targets) gameplayApplyDoorState(session, entity, active)
    gameplayPublish({
      kind: "checkpoint.activate",
      tile,
      detail: active ? "switch-on" : "switch-off",
    })
  }

  if (floor === VOXEL_BLOCK.PLATE) {
    gameplayPublish({ kind: "checkpoint.activate", tile, detail: "plate" })
    const entity = gameplayPeekEntities().find(
      (e) => e.kind === "pressure_plate"
    )
    if (entity?.targets) gameplayApplyDoorState(session, entity, true)
  }

  if (floor === VOXEL_BLOCK.COLLECTIBLE) {
    const cell = {
      cellX: tile.tileX,
      cellY: WORLD_FLOOR_CELL_Y,
      cellZ: tile.tileZ,
    }
    session.volume.removeBlock(cell)
    resourcesAdjust({ collectibles: 1 })
    gameplayPublish({ kind: "objective.completed", detail: "collectible" })
  }

  void detail
}
