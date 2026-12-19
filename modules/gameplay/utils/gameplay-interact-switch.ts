import { entitiesRequestElevatorFloor } from "@modules/entities"
import { useEntitiesRuntime } from "@modules/entities/stores/entities-runtime-store"
import {
  gameplayApplyDoorState,
  gameplayPeekEntities,
  gameplayToggleSwitch,
} from "@modules/gameplay/utils/gameplay-entity-session"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import type { VoxelTileCoord } from "@modules/voxel"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

export function gameplayInteractSwitchTile(
  session: WorldGameSession,
  tile: VoxelTileCoord
): void {
  const entity = gameplayPeekEntities().find((entry) =>
    entry.tiles.some((t) => t.tileX === tile.tileX && t.tileZ === tile.tileZ)
  )
  const elevator = gameplayPeekEntities().find(
    (entry) =>
      entry.kind === "elevator" &&
      entry.targets?.some(
        (t) => t.tileX === tile.tileX && t.tileZ === tile.tileZ
      )
  )
  if (elevator) {
    const floors = elevator.floorCellY ?? [0, 2, 4]
    const runtime = useEntitiesRuntime
      .getState()
      .entities.find((e) => e.definition.id === elevator.id)
    const current = runtime?.targetFloorIndex ?? 0
    const next = (current + 1) % floors.length
    entitiesRequestElevatorFloor(elevator.id, next)
    gameplayPublish({
      kind: "checkpoint.activate",
      tile,
      detail: `elevator-floor-${next}`,
    })
    return
  }
  const active = entity ? gameplayToggleSwitch(entity.id) : true
  if (entity?.targets) gameplayApplyDoorState(session, entity, active)
  gameplayPublish({
    kind: "checkpoint.activate",
    tile,
    detail: active ? "switch-on" : "switch-off",
  })
}
