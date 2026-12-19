import {
  type EntityRuntimeState,
  entitiesRuntimePatch,
} from "@modules/entities/stores/entities-runtime-store"
import { entitiesTickFallingHazards } from "@modules/entities/utils/entities-tick-hazards"
import {
  tickElevator,
  tickMovingPlatform,
  tickWanderer,
} from "@modules/entities/utils/entities-tick-motion"
import type { PlayerTilePosition } from "@modules/player/player.types"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

export function entitiesTickEntity(
  session: WorldGameSession,
  entry: EntityRuntimeState,
  playerTile: PlayerTilePosition,
  deltaMs: number
): void {
  const { definition } = entry
  const elapsedMs = entry.elapsedMs + deltaMs
  switch (definition.kind) {
    case "moving_platform": {
      const waypoints = definition.waypoints?.length
        ? definition.waypoints
        : definition.tiles
      if (!waypoints.length) break
      const result = tickMovingPlatform(
        session,
        definition.id,
        waypoints,
        entry.waypointIndex,
        elapsedMs,
        playerTile
      )
      entitiesRuntimePatch(definition.id, result)
      break
    }
    case "elevator": {
      const shaft = definition.tiles[0] ?? { tileX: 0, tileZ: 0 }
      const floors = definition.floorCellY ?? [0, 2, 4]
      const result = tickElevator(
        session,
        definition.id,
        shaft,
        floors,
        entry.floorIndex,
        entry.targetFloorIndex,
        elapsedMs,
        playerTile
      )
      entitiesRuntimePatch(definition.id, result)
      break
    }
    case "wanderer": {
      if (!definition.goal) break
      const result = tickWanderer(
        session,
        entry.wanderTile,
        definition.goal,
        elapsedMs
      )
      entitiesRuntimePatch(definition.id, result)
      break
    }
    case "hazard_spawner":
      entitiesTickFallingHazards(session, elapsedMs, playerTile)
      break
    default:
      entitiesRuntimePatch(definition.id, { elapsedMs })
  }
}
