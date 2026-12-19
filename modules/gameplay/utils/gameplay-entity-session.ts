import { VOXEL_BLOCK, type VoxelTileCoord } from "@modules/voxel"
import { WORLD_FLOOR_CELL_Y } from "@modules/world/world.constants"
import type { WorldGameSession } from "@modules/world/world-voxel.types"

export type GameplayEntityKind =
  | "switch"
  | "door"
  | "pressure_plate"
  | "moving_platform"
  | "elevator"
  | "hazard_spawner"
  | "wanderer"

export type GameplayEntityDefinition = Readonly<{
  id: string
  kind: GameplayEntityKind
  tiles: readonly VoxelTileCoord[]
  /** Door / platform cells toggled by this entity. */
  targets?: readonly VoxelTileCoord[]
  active?: boolean
  /** Horizontal path for moving platforms. */
  waypoints?: readonly VoxelTileCoord[]
  /** Elevator stop heights in cell-Y offsets above floor layer. */
  floorCellY?: readonly number[]
  /** Pathfinding goal tile. */
  goal?: VoxelTileCoord
  /** Hazard spawn period (ms). */
  periodMs?: number
}>

type SessionEntities = {
  generation: number
  entities: GameplayEntityDefinition[]
}

let sessionEntities: SessionEntities | null = null

export function gameplayInstallEntities(
  generation: number,
  entities: readonly GameplayEntityDefinition[]
): void {
  sessionEntities = {
    generation,
    entities: entities.map((entity) => ({ ...entity })),
  }
}

export function gameplayPeekEntities(): readonly GameplayEntityDefinition[] {
  return sessionEntities?.entities ?? []
}

export function gameplayEntityGeneration(): number | null {
  return sessionEntities?.generation ?? null
}

export function gameplayResetEntities(): void {
  sessionEntities = null
}

export function gameplayToggleSwitch(entityId: string): boolean {
  if (!sessionEntities) return false
  const index = sessionEntities.entities.findIndex((e) => e.id === entityId)
  if (index < 0) return false
  const entity = sessionEntities.entities[index]
  if (entity?.kind !== "switch") return false
  const active = !entity.active
  sessionEntities.entities[index] = { ...entity, active }
  return active
}

export function gameplayApplyDoorState(
  session: WorldGameSession,
  entity: GameplayEntityDefinition,
  open: boolean
): void {
  if (!entity.targets?.length) return
  const { volume } = session
  for (const tile of entity.targets) {
    const cell = {
      cellX: tile.tileX,
      cellY: WORLD_FLOOR_CELL_Y,
      cellZ: tile.tileZ,
    }
    if (open) volume.removeBlock(cell)
    else volume.placeBlock(cell, VOXEL_BLOCK.DOOR)
  }
}
