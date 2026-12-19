import { useGameplayPlayerAttributes } from "@modules/gameplay/stores/gameplay-player-attributes-store"
import {
  gameplayApplyDoorState,
  gameplayPeekEntities,
} from "@modules/gameplay/utils/gameplay-entity-session"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayInteractSwitchTile } from "@modules/gameplay/utils/gameplay-interact-switch"
import { gameplayObjectivesOnCollectiblesChanged } from "@modules/gameplay/utils/gameplay-objectives"
import { gameplayAttributesModifyElement } from "@modules/gameplay/utils/gameplay-player-attributes-api"
import { gameplayPeekActiveScenarioId } from "@modules/gameplay/utils/gameplay-scenario-attribute-session"
import { gameplayFloorBlockAt } from "@modules/gameplay/utils/gameplay-tile-blocks"
import { interactionsFacingTile } from "@modules/interactions/utils/interactions-facing-tile"
import type { PlayerFrame } from "@modules/player/player.types"
import type { PlayerInputDirection } from "@modules/player/utils/player-directional-input"
import { resourcesAdjust } from "@modules/resources"
import { VOXEL_BLOCK, type VoxelTileCoord } from "@modules/voxel"
import {
  type WorldGameSession,
  worldAcquireRollValidationContext,
} from "@modules/world"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"

function gameplayInteractPlate(
  session: WorldGameSession,
  tile: VoxelTileCoord
) {
  gameplayPublish({ kind: "checkpoint.activate", tile, detail: "plate" })
  const entity = gameplayPeekEntities().find((e) => e.kind === "pressure_plate")
  if (entity?.targets) gameplayApplyDoorState(session, entity, true)
}

function gameplayInteractCollectible(
  session: WorldGameSession,
  tile: VoxelTileCoord
) {
  const cell = {
    cellX: tile.tileX,
    cellY: WORLD_FLOOR_CELL_Y,
    cellZ: tile.tileZ,
  }
  session.volume.removeBlock(cell)
  resourcesAdjust({ collectibles: 1 })
  if (gameplayPeekActiveScenarioId() === "objects-collectibles") {
    const fire = useGameplayPlayerAttributes.getState().elements.fire
    gameplayAttributesModifyElement(
      "fire",
      { points: fire.points + 1 },
      "collectible"
    )
  }
  gameplayObjectivesOnCollectiblesChanged()
}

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

  if (floor === VOXEL_BLOCK.SWITCH) gameplayInteractSwitchTile(session, tile)
  if (floor === VOXEL_BLOCK.PLATE) gameplayInteractPlate(session, tile)
  if (floor === VOXEL_BLOCK.COLLECTIBLE)
    gameplayInteractCollectible(session, tile)

  void detail
}
