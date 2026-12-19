import type { GameplayEntityDefinition } from "@modules/gameplay/utils/gameplay-entity-session"
import type { VoxelTileCoord } from "@modules/voxel"
import { create } from "zustand"

export type EntityRuntimeState = Readonly<{
  definition: GameplayEntityDefinition
  waypointIndex: number
  floorIndex: number
  targetFloorIndex: number
  wanderTile: VoxelTileCoord
  elapsedMs: number
  carryDelta: { x: number; y: number; z: number }
  fallingCells: readonly {
    cellX: number
    cellY: number
    cellZ: number
    blockId: string
  }[]
}>

export type EntitiesRuntimeSnapshot = {
  sessionGeneration: number
  entities: EntityRuntimeState[]
}

export const useEntitiesRuntime = create<EntitiesRuntimeSnapshot>(() => ({
  sessionGeneration: 0,
  entities: [],
}))

export function entitiesRuntimeReset(
  generation: number,
  definitions: readonly GameplayEntityDefinition[]
): void {
  useEntitiesRuntime.setState({
    sessionGeneration: generation,
    entities: definitions.map((definition) => ({
      definition,
      waypointIndex: 0,
      floorIndex: 0,
      targetFloorIndex: 0,
      wanderTile: definition.tiles[0]
        ? { ...definition.tiles[0] }
        : { tileX: 0, tileZ: 0 },
      elapsedMs: 0,
      carryDelta: { x: 0, y: 0, z: 0 },
      fallingCells: [],
    })),
  })
}

export function entitiesRuntimePatch(
  id: string,
  patch: Partial<Omit<EntityRuntimeState, "definition">>
): void {
  useEntitiesRuntime.setState((state) => ({
    entities: state.entities.map((entry) =>
      entry.definition.id === id ? { ...entry, ...patch } : entry
    ),
  }))
}
