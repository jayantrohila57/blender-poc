import { useGameplayRuntime } from "@modules/gameplay/stores/gameplay-runtime-store"
import { gameplayHasCapability } from "@modules/gameplay/utils/gameplay-capabilities"
import {
  gameplayApplyDoorState,
  gameplayPeekEntities,
} from "@modules/gameplay/utils/gameplay-entity-session"
import { gameplayPublish } from "@modules/gameplay/utils/gameplay-event-log"
import { gameplayApplyGravityZoneForFloor } from "@modules/gameplay/utils/gameplay-gravity-zone-tile"
import { gameplayApplyHazardDamage } from "@modules/gameplay/utils/gameplay-hazards"
import { gameplayObjectivesOnTile } from "@modules/gameplay/utils/gameplay-objectives"
import {
  gameplayFloorBlockAt,
  gameplayIsCheckpoint,
  gameplayIsDestination,
  gameplayIsHazard,
} from "@modules/gameplay/utils/gameplay-tile-blocks"
import { VOXEL_BLOCK, type VoxelTileCoord } from "@modules/voxel"
import type {
  WorldGameSession,
  WorldVoxelRollValidationContext,
} from "@modules/world"

function plateEntityAt(tile: VoxelTileCoord) {
  return gameplayPeekEntities().find(
    (entity) =>
      entity.kind === "pressure_plate" &&
      entity.tiles.some(
        (entry) => entry.tileX === tile.tileX && entry.tileZ === tile.tileZ
      )
  )
}

function gameplayObservePlateLeave(
  session: WorldGameSession,
  world: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord
): void {
  const leavingFloor = gameplayFloorBlockAt(world, tile)
  if (leavingFloor !== VOXEL_BLOCK.PLATE) return
  const plateEntity = plateEntityAt(tile)
  if (plateEntity) gameplayApplyDoorState(session, plateEntity, false)
}

function gameplayObservePlateEnter(
  session: WorldGameSession,
  world: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord
): void {
  const floor = gameplayFloorBlockAt(world, tile)
  if (floor !== VOXEL_BLOCK.PLATE) return
  const plateEntity = plateEntityAt(tile)
  if (plateEntity?.targets) gameplayApplyDoorState(session, plateEntity, true)
}

function gameplayObserveFloorTile(
  world: WorldVoxelRollValidationContext,
  tile: VoxelTileCoord
): void {
  const floor = gameplayFloorBlockAt(world, tile)
  if (gameplayHasCapability("gravity-zones"))
    gameplayApplyGravityZoneForFloor(floor)
  if (gameplayIsHazard(floor)) gameplayApplyHazardDamage("hazard-tile")
  if (gameplayIsCheckpoint(floor)) {
    useGameplayRuntime.setState({ checkpointTile: { ...tile } })
    gameplayPublish({ kind: "checkpoint.activate", tile })
  }
  gameplayObjectivesOnTile(
    tile,
    gameplayIsCheckpoint(floor) || gameplayIsDestination(floor)
  )
}

export function gameplayObserveTileEnter(
  session: WorldGameSession,
  world: WorldVoxelRollValidationContext,
  previousTile: VoxelTileCoord | null,
  tile: VoxelTileCoord
): void {
  if (previousTile) gameplayObservePlateLeave(session, world, previousTile)
  gameplayPublish({ kind: "player.tile.enter", tile })
  gameplayObservePlateEnter(session, world, tile)
  gameplayObserveFloorTile(world, tile)
}
