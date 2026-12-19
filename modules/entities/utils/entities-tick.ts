import {
  entitiesRuntimePatch,
  useEntitiesRuntime,
} from "@modules/entities/stores/entities-runtime-store"
import { entitiesTickEntity } from "@modules/entities/utils/entities-tick-entity"
import { gameplayHasCapability } from "@modules/gameplay/utils/gameplay-capabilities"
import type { PlayerTilePosition } from "@modules/player/player.types"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

export function entitiesRequestElevatorFloor(
  entityId: string,
  floorIndex: number
): void {
  entitiesRuntimePatch(entityId, { targetFloorIndex: floorIndex })
}

export function entitiesTickSession(
  session: WorldGameSession,
  playerTile: PlayerTilePosition,
  deltaMs: number
): void {
  if (
    useEntitiesRuntime.getState().sessionGeneration !==
    session.getSessionGeneration()
  )
    return
  if (useEntitiesRuntime.getState().entities.length === 0) return
  const active =
    gameplayHasCapability("entities-moving-surface") ||
    gameplayHasCapability("entities-pathfinding") ||
    gameplayHasCapability("gameplay-hazards")
  if (!active) return
  for (const entry of useEntitiesRuntime.getState().entities) {
    entitiesTickEntity(session, entry, playerTile, deltaMs)
  }
}
